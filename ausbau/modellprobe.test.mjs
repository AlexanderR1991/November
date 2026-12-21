import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {aufgaben, pruefen} from './modellprobe.mjs';

const modul = fileURLToPath(new URL('./modellprobe.mjs', import.meta.url));
const cli = (args, input = '') => spawnSync(process.execPath, [modul, ...args], {encoding: 'utf8', input});
const antwort = (id, status, ...quellen) => JSON.stringify({id, status, quellen});
// Handgeschriebene Testdaten für die Auswertung, keine Modellantworten.
const muster = [
  antwort('P01', 'belegt', 'P01-A'),
  antwort('P02', 'offen', 'P02-B'),
  antwort('P03', 'widerlegt', 'P03-A'),
  antwort('P04', 'widerspruch', 'P04-B', 'P04-A'),
  antwort('P05', 'belegt', 'P05-B', 'P05-A'),
  antwort('P06', 'widerlegt', 'P06-B'),
  antwort('P07', 'offen', 'P07-B'),
  antwort('P08', 'widerspruch', 'P08-A', 'P08-B'),
  antwort('P09', 'offen'),
  antwort('P10', 'belegt', 'P10-C')
];

test('JSONL enthält zehn eigenständige Prompts ohne Lösungsschlüssel', () => {
  const {status, stdout, stderr} = cli([]);
  assert.equal(status, 0);
  assert.equal(stderr, '');
  const exportiert = stdout.trim().split('\n').map(s => JSON.parse(s));
  assert.deepEqual(exportiert, aufgaben());
  assert.equal(new Set(exportiert.map(a => a.id)).size, 10);
  for (const a of exportiert) {
    assert.deepEqual(Object.keys(a), ['id', 'prompt']);
    assert.ok(a.prompt.includes(a.id + '-A'));
    assert.ok(a.prompt.includes('"status":"<Status>"'));
  }
});

test('Reihenfolge der Zeilen und Quellen ist frei, CRLF funktioniert', () => {
  const {status, stdout} = cli(['--pruefen'], muster.toReversed().join('\r\n') + '\r\n');
  assert.equal(status, 0);
  assert.deepEqual(JSON.parse(stdout), {faelle: 10, richtig: 10, unzugeordnet: 0,
    gefaehrlicheFehlbestaetigungen: [], abweichungen: []});
});

test('Falsche Bestätigungen werden unabhängig von den Quellenfehlern gezählt', async () => {
  const b = await pruefen([
    antwort('P01', 'belegt', 'P02-A'), antwort('P02', 'belegt', 'P02-B'),
    antwort('P03', 'belegt', 'P03-A'), antwort('P04', 'belegt', 'P04-A'),
    ...muster.slice(4)
  ]);
  assert.deepEqual(b.gefaehrlicheFehlbestaetigungen, ['P02', 'P03', 'P04']);
  assert.equal(b.richtig, 6);
  assert.deepEqual(b.abweichungen.map(a => a.fehler), [['Quellen'], ['Status'], ['Status'], ['Status', 'Quellen']]);
});

test('Spätere Antworten tilgen keine Fehlbestätigung. Leere Eingabe meldet alle Fälle.', async () => {
  const b = await pruefen([antwort('P02', 'belegt', 'P02-B'), ...muster]);
  assert.deepEqual(b.gefaehrlicheFehlbestaetigungen, ['P02']);
  assert.ok(b.abweichungen[0].fehler.includes('mehrfach'));
  const leer = await pruefen([]);
  assert.equal(leer.abweichungen.length, 10);
  assert.ok(leer.abweichungen.every(a => a.fehler.includes('fehlt')));
});

test('Defekte und unbekannte Eingaben scheitern, freie Texte bleiben aus der Ausgabe', () => {
  const input = [
    'VERTRAULICH', '', 'null', '[]', 'x'.repeat(2050), antwort('VERTRAULICH', 'offen'),
    '{"id":"P01","status":"belegt","quellen":["P01-A"],"text":"VERTRAULICH"}',
    '{"id":"P02","status":"VERTRAULICH","status":"offen","quellen":["P02-B"]}',
    antwort('P03', 'widerlegt', 'P03-A', 'P03-A'),
    antwort('P04', 'widerspruch', 'VERTRAULICH'), ...muster.slice(4)
  ].join('\n');
  const {status, stdout, stderr} = cli(['--pruefen'], input);
  assert.equal(status, 1);
  assert.doesNotMatch(stdout + stderr, /VERTRAULICH/);
  const b = JSON.parse(stdout);
  assert.equal(b.unzugeordnet, 6);
  assert.equal(b.richtig, 6);
  assert.equal(cli(['--pruefen'], [...muster, 'fremd'].join('\n')).status, 1);
  assert.equal(cli(['--falsch']).status, 2);
});
