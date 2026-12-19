import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const sandbox = Object.create(null);
runInNewContext(read('labor.js'), sandbox, { filename: 'labor.js', timeout: 1000 });
const ids = ['N004', 'N012', 'N036', 'N060', 'N108', 'N132', 'N169', 'N180', 'N228'];
const catalog = read('fragen.tsv').trim().split(/\r?\n/).slice(1).map(row => row.split('\t')[0]);
const de = sandbox.labor('de'), en = sandbox.labor('en');
const values = (collection, id, x) =>
  Array.from(collection.find(p => p.id === id).evaluate(x).numbers, pair => pair[1]);

test('Das Skript stellt offline nur labor bereit und verwendet stabile Kennungen', () => {
  assert.deepEqual(Object.keys(sandbox), ['labor']);
  for (const id of ids) assert.equal(catalog.filter(value => value === id).length, 1);
  assert.throws(() => sandbox.labor('fr'), { name: 'RangeError' });
  for (const probes of [de, en]) assert.deepEqual(Array.from(probes, p => p.id), ids);
});

test('Beide Sprachen decken jeden ganzzahligen Reglerwert ab', () => {
  const shape = 'id title thesis setup label min max start control evaluate finding limit'.split(' ').sort();
  const validText = s => typeof s === 'string' && s.trim() !== '' && !/[:;]|NaN|undefined|Infinity/.test(s);
  for (const [i, a] of de.entries()) {
    const b = en[i];
    for (const p of [a, b]) {
      assert.deepEqual(Object.keys(p).sort(), shape);
      assert.ok([p.min, p.start, p.control, p.max].every(Number.isInteger));
      assert.ok(p.min < p.max && p.start !== p.control);
      for (const x of [p.min - 1, p.min + 0.1, p.max + 1, NaN, null, String(p.start)]) {
        assert.throws(() => p.evaluate(x), { name: 'RangeError' });
      }
      assert.notDeepEqual(p.evaluate(p.start).numbers, p.evaluate(p.control).numbers);
      assert.notEqual(p.evaluate(p.start).note, p.evaluate(p.control).note);
    }
    for (const key of ['min', 'max', 'start', 'control']) assert.equal(a[key], b[key]);
    for (const key of ['title', 'thesis', 'setup', 'label', 'finding', 'limit']) {
      assert.ok(validText(a[key]) && validText(b[key]));
      assert.notEqual(a[key], b[key]);
    }
    for (let x = a.min; x <= a.max; x++) {
      for (const p of [a, b]) {
        const r = p.evaluate(x);
        assert.deepEqual(Object.keys(r).sort(), ['note', 'numbers']);
        assert.deepEqual(p.evaluate(x), r);
        assert.ok(validText(r.note));
        assert.equal(r.numbers.length, 3);
        for (const pair of r.numbers) assert.ok(pair.length === 2 && pair.every(validText));
      }
      assert.notEqual(a.evaluate(x).note, b.evaluate(x).note);
      const normalize = s => s.replace(',', '.').replace('Gleichstand', 'Tie');
      assert.deepEqual(values(de, a.id, x).map(normalize), values(en, b.id, x));
    }
  }
});

test('N004 · Die fünfte Frage verdrängt genau einen Einwand', () => {
  assert.deepEqual(values(de, 'N004', 4), ['20 min', '4/4', '0']);
  assert.deepEqual(values(de, 'N004', 5), ['25 min', '3/4', '1']);
  assert.deepEqual(values(de, 'N004', 8), ['40 min', '0/4', '4']);
});

test('N012 · Auch bei angebrochenen Zehnern bleibt das ganze Geld nachvollziehbar', () => {
  for (let x = 0; x <= 50; x++) {
    const [a, b, change] = values(de, 'N012', x);
    const rest = parseInt(change, 10);
    assert.equal(a, '10');
    assert.equal(10 * Number(b) + rest + x, 100);
    assert.ok(rest >= 0 && rest < 10);
    assert.equal(a === b, x === 0);
  }
});

test('N036 · Eigene und gemeinsame Abschlüsse ändern sich in entgegengesetzte Richtungen', () => {
  for (let x = 0; x <= 5; x++) {
    const [a, b, total] = values(de, 'N036', x).map(Number);
    assert.equal(a + b, total);
    assert.equal(total - 16, 10 - a);
    assert.equal(total, 16 + x);
  }
});

test('N060 · Die Zeitbilanz bleibt beiderseits der Umstiegsgrenze positiv', () => {
  assert.deepEqual(values(de, 'N060', 2), ['10', '60 min', '400 min']);
  assert.deepEqual(values(de, 'N060', 3), ['0', '0 min', '1000 min']);
});

test('N108 · Unabhängige Zählung über die Anzahl der Wahlmöglichkeiten je Sommer', () => {
  const counts = [4 ** 4, 4 * 3 ** 3, 4 * 3 * 2 * 2, 4 * 3 * 2 * 1];
  for (const [wait, count] of counts.entries()) {
    assert.deepEqual(values(de, 'N108', wait).map(Number), [count, 24, count - 24]);
  }
});

test('N132 · Alle möglichen Antworten der nicht erreichten Gruppe liegen in den Grenzen', () => {
  for (let x = 0; x <= 30; x++) {
    const outcomes = Array.from({ length: x + 1 }, (_, yes) => 18 + yes);
    const n = 20 + x;
    assert.deepEqual(values(de, 'N132', x), ['18/20', Math.min(...outcomes) + '/' + n, Math.max(...outcomes) + '/' + n]);
    assert.equal(outcomes.every(yes => yes > n / 2), x < 16);
  }
});

test('N169 · Vier zusätzliche Sekunden fehlen genau an der Grenze', () => {
  assert.deepEqual(values(de, 'N169', 15), ['4/4', '4/4', '0 s']);
  assert.deepEqual(values(de, 'N169', 16), ['4/4', '3/4', '4 s']);
  assert.deepEqual(values(de, 'N169', 30), ['4/4', '2/4', '60 s']);
});

test('N180 · Die Reihenfolge kippt bei unveränderten Einzelnoten', () => {
  assert.deepEqual(values(de, 'N180', 4), ['6,6', '7,2', 'Noor']);
  assert.deepEqual(values(en, 'N180', 5), ['7.0', '7.0', 'Tie']);
  assert.deepEqual(values(en, 'N180', 6), ['7.4', '6.8', 'Mira']);
});

test('N228 · Mehr Meldungen, Gleichstand und weniger Meldungen bei gleicher Fehlerzahl', () => {
  assert.deepEqual(values(de, 'N228', 3), ['8/8', '3/12', '9']);
  assert.deepEqual(values(de, 'N228', 8), ['8/8', '8/12', '4']);
  assert.deepEqual(values(de, 'N228', 12), ['8/8', '12/12', '0']);
});
