import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { gameRequest } from './spielserver.mjs';

// Pro Test eine flüchtige Datenbank. Die SQL-Abfragen laufen wirklich,
// nur die asynchrone Schnittstelle zu D1 wird hier nachgebildet.
function database(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  sql.exec(`CREATE TABLE november_runden_v1 (
    receipt TEXT PRIMARY KEY, motte INTEGER, gezeit INTEGER, halo INTEGER
  )`);
  function statement(query, args = []) {
    const prepared = sql.prepare(query);
    return {
      bind(...values) { return statement(query, values); },
      async run() {
        const { changes, lastInsertRowid } = prepared.run(...args);
        return { success: true, results: [], meta: { changes, last_row_id: lastInsertRowid } };
      },
      async all() {
        const results = prepared.all(...args).map(row => ({ ...row }));
        return { success: true, results, meta: { changes: 0 } };
      }
    };
  }
  return {
    db: { prepare: query => statement(query) },
    rows: () => sql.prepare('SELECT * FROM november_runden_v1 ORDER BY receipt').all()
      .map(row => ({ ...row }))
  };
}

// Fest vorgegebene synthetische UUIDs. Die Request-Objekte bleiben im Prozess.
const id = n => '70000000-0000-4000-8000-' + String(n).padStart(12, '0');
const storedId = n => createHash('sha256').update(id(n).toLowerCase()).digest('hex');
const save = (n, codes) => ({ action: 'save', receipt: id(n), codes });
const remove = n => ({ action: 'delete', receipt: id(n) });
const headers = { 'X-November': 'spiel-v1', 'Content-Type': 'application/json' };

function send(db, body, overrides = {}) {
  const request = new Request('https://example.test/api/spiel', {
    method: 'POST', headers, body: JSON.stringify(body), ...overrides
  });
  return gameRequest(request, db);
}

async function change(db, payload) {
  const response = await send(db, payload);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
}

function blank() {
  return { total: 0, counts: Array.from({ length: 3 }, () => Array(8).fill(0)) };
}

async function checkStats(db, expected) {
  const response = await send(db, { action: 'stats' });
  assert.equal(response.status, 200);
  // Exakte Struktur schließt zusätzliche Felder, Quittungen und Einzelverläufe aus.
  const text = await response.text();
  assert.doesNotMatch(text, /receipt|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/i);
  assert.deepEqual(JSON.parse(text), expected);
}

test('Alle 64 Spielverläufe werden in jeder Zwischenbilanz richtig zugeordnet', async t => {
  const { db, rows } = database(t);
  const expected = blank();
  await checkStats(db, expected);
  // Erzeuge die Pfade aus den sechs einzelnen Entscheidungen. Die Folgeantwort
  // darf den Vergleich der beiden Hauptentscheidungen nie beeinflussen.
  for (let path = 0; path < 64; path++) {
    const bits = path.toString(2).padStart(6, '0').split('').map(Number);
    const choices = [bits[0], bits[2], bits[4]];
    const codes = choices.map((choice, i) => 2 * choice + bits[2 * i + 1]);
    await change(db, save(path + 1, codes));
    expected.total++;
    for (let i = 0; i < 3; i++) {
      const repeated = i > 0 && choices[i] === choices[i - 1];
      expected.counts[i][codes[i] + (repeated ? 4 : 0)]++;
    }
    await checkStats(db, expected);
  }
  assert.equal(rows().length, 64);
  assert.deepEqual(expected.counts, [
    [16, 16, 16, 16, 0, 0, 0, 0],
    [8, 8, 8, 8, 8, 8, 8, 8],
    [8, 8, 8, 8, 8, 8, 8, 8]
  ]);
});

test('Dieselbe Quittung zählt einmal und behält die erste Antwort', async t => {
  const { db, rows } = database(t);
  await change(db, save(1, [0, 1, 3]));
  const original = rows();
  assert.deepEqual(original, [{ receipt: storedId(1), motte: 0, gezeit: 1, halo: 3 }]);
  await change(db, save(1, [0, 1, 3]));
  await change(db, save(1, [3, 0, 1]));
  assert.deepEqual(rows(), original);
  await checkStats(db, {
    total: 1,
    counts: [[1,0,0,0,0,0,0,0], [0,0,0,0,0,1,0,0], [0,0,0,1,0,0,0,0]]
  });
});

test('Löschen wirkt nur auf die angegebene Runde und bleibt wiederholbar', async t => {
  const { db, rows } = database(t);
  await change(db, save(1, [0, 1, 3]));
  await change(db, save(2, [3, 2, 0]));
  const before = rows();
  await change(db, remove(3));
  assert.deepEqual(rows(), before);
  await change(db, remove(1));
  assert.deepEqual(rows().map(row => row.receipt), [storedId(2)]);
  await change(db, remove(1));
  await checkStats(db, {
    total: 1,
    counts: [[0,0,0,1,0,0,0,0], [0,0,0,0,0,0,1,0], [1,0,0,0,0,0,0,0]]
  });
  await change(db, remove(2));
  assert.deepEqual(rows(), []);
  await checkStats(db, blank());
});

async function reject(db, body, overrides = {}) {
  const result = await send(db, body, overrides);
  assert.ok(result.status >= 400 && result.status < 500,
    'Erwartet wurde eine 4xx-Antwort für ' + JSON.stringify({ body, overrides }) + ', erhalten ' + result.status);
}

test('Fehlerhafte Nutzdaten und Zusatzfelder ändern keine Runde', async t => {
  const { db, rows } = database(t);
  await change(db, save(1, [2, 1, 1]));
  const before = rows();
  for (const body of [
    null, [], {}, true, 'stats', { action: 'unbekannt' }, { action: 'save' },
    { action: 'delete' }, { action: 'stats', receipt: id(1) },
    { ...remove(1), codes: [0, 1, 3] }, { ...save(2, [0, 1, 3]), name: 'Beispiel' },
    { action: 'stats', more: true }, { action: 'save', codes: [0, 1, 3] },
    { action: 'save', receipt: id(2) }
  ]) await reject(db, body);
  for (const codes of [null, 1, {}, '013', [], [0, 1], [0, 1, 3, 2],
    [-1, 1, 3], [0, 4, 3], [0, 1, 8], [0, 1.5, 2], [0, null, 2], [0, 1, false],
    ['0', 1, 3], [[0], 1, 3]]) {
    await reject(db, save(2, codes));
  }
  for (const receipt of [null, 123, '', 'abc', [id(2)], id(2) + ' ', id(2).replace('-4000-', '-1000-'),
    id(2).replace('-8000-', '-7000-')]) {
    await reject(db, { ...save(2, [0, 1, 3]), receipt });
    await reject(db, { action: 'delete', receipt });
  }
  await reject(db, null, { body: '{' });
  await reject(db, null, { body: '' });
  await reject(db, null, { body: ' '.repeat(512) + JSON.stringify(save(2, [0, 1, 3])) });
  await reject(db, save(2, [0, 1, 3]), { headers: { ...headers, 'Content-Length': '513' } });
  assert.deepEqual(rows(), before);
});

test('Methode und beide Pflichtheader gelten für alle Aktionen', async t => {
  const { db, rows } = database(t);
  await change(db, save(1, [1, 2, 3]));
  const before = rows();
  for (const body of [save(2, [0, 1, 3]), remove(1), { action: 'stats' }]) {
    for (const h of [
      { 'Content-Type': 'application/json' },
      { ...headers, 'X-November': 'spiel-v2' },
      { ...headers, 'Content-Type': 'text/plain' },
      { ...headers, Origin: 'https://other.example.test' },
      { ...headers, 'Sec-Fetch-Site': 'cross-site' },
      { 'X-November': 'spiel-v1' }
    ]) await reject(db, body, { headers: h });
    await reject(db, body, { method: 'PUT' });
  }
  await reject(db, null, { method: 'GET', body: undefined });
  assert.deepEqual(rows(), before);
});

test('Zwei verschiedene Quittungen für denselben Verlauf erhöhen alle drei Summen', async t => {
  const { db } = database(t);
  await change(db, save(1, [1, 1, 1]));
  await change(db, save(2, [1, 1, 1]));
  await checkStats(db, {
    total: 2,
    counts: [[0,2,0,0,0,0,0,0], [0,0,0,0,0,2,0,0], [0,0,0,0,0,2,0,0]]
  });
});

test('Die Schreibweise der Quittung ändert weder Zählung noch Löschbarkeit', async t => {
  const { db, rows } = database(t);
  const receipt = 'f7be399c-52d3-496a-ae80-9ba880557d8b';
  const options = { headers: {
    ...headers, 'Content-Type': 'application/json; charset=utf-8',
    Origin: 'https://example.test', 'Sec-Fetch-Site': 'same-origin'
  } };
  const response = await send(db, { action: 'save', receipt, codes: [0, 1, 2] }, options);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const snapshot = rows();
  assert.equal(snapshot.length, 1);
  await change(db, { action: 'save', receipt: receipt.toUpperCase(), codes: [2, 1, 0] });
  assert.deepEqual(rows(), snapshot);
  await change(db, { action: 'delete', receipt: receipt.toUpperCase() });
  await checkStats(db, blank());
});
