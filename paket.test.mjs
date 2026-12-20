import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {
  copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync,
  readdirSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function umgebung(t) {
  const ordner = mkdtempSync(join(realpathSync(tmpdir()), 'november-test-'));
  t.after(() => rmSync(ordner, {recursive: true, force: true}));
  const projekt = join(ordner, 'privat');
  const quelle = join(projekt, 'wache');
  const ziel = join(ordner, 'ausgabe');
  mkdirSync(quelle, {recursive: true});
  copyFileSync(new URL('./paket.mjs', import.meta.url), join(projekt, 'paket.mjs'));
  writeFileSync(join(projekt, 'privat.db'), 'vertraulich');
  mkdirSync(join(projekt, '.git'));
  const namen = ['LICENSE', 'index.html', 'faelle.js', 'wache.css', 'kern.js', 'wache.js', 'kern.test.mjs', 'README.md'];
  for (const name of namen) writeFileSync(join(quelle, name), name + ' · Probe\n');
  const lauf = (...args) => spawnSync(process.execPath, [join(projekt, 'paket.mjs'), ...args],
    {cwd: ordner, encoding: 'utf8'});
  const ja = (...args) => {
    const ergebnis = lauf(...args);
    assert.equal(ergebnis.status, 0, ergebnis.stderr);
  };
  const nein = (...args) => assert.equal(lauf(...args).status, 1, args.join(' '));
  return {projekt, quelle, ziel, namen, ja, nein};
}

test('Zwei getrennte Ausgaben enthalten dieselben acht Dateien und exakte Prüfsummen', t => {
  const {quelle, ziel, namen, ja} = umgebung(t);
  const liste = namen.sort().map(name => {
    const bytes = readFileSync(join(quelle, name));
    return createHash('sha256').update(bytes).digest('hex') + '  ' + name + '\n';
  }).join('');
  for (const ausgabe of [ziel, ziel + '-2']) {
    ja(ausgabe);
    ja('--check', ausgabe);
    assert.deepEqual(readdirSync(ausgabe).sort(), [...namen, 'SHA256SUMS'].sort());
    assert.equal(readFileSync(join(ausgabe, 'SHA256SUMS'), 'utf8'), liste);
    for (const name of namen) assert.deepEqual(readFileSync(join(ausgabe, name)), readFileSync(join(quelle, name)));
  }
});

test('Pflichtziel außerhalb des Projekts, keine Überschreibung oder stillschweigende Reparatur', t => {
  const {projekt, ziel, ja, nein} = umgebung(t);
  nein();
  nein('--check');
  nein(join(projekt, 'ausgabe'));
  nein('--check', ziel);
  assert(!existsSync(ziel));
  ja(ziel);
  nein(ziel);
  const datei = join(ziel, 'faelle.js');
  const original = readFileSync(datei);
  writeFileSync(datei, 'andere Fassung');
  nein('--check', ziel);
  assert.equal(readFileSync(datei, 'utf8'), 'andere Fassung');
  writeFileSync(datei, original);
  writeFileSync(join(ziel, 'SHA256SUMS'), 'falsch');
  nein('--check', ziel);
});

test('Unbekannte Dateien in Quelle oder Ausgabe sowie fehlende Quellen stoppen die Prüfung', t => {
  const {quelle, ziel, ja, nein} = umgebung(t);
  const extra = join(quelle, '.env');
  writeFileSync(extra, 'privat');
  nein(ziel);
  assert(!existsSync(ziel));
  rmSync(extra);
  ja(ziel);
  mkdirSync(join(ziel, '.git'));
  nein('--check', ziel);
  rmSync(join(quelle, 'kern.js'));
  nein(ziel + '-2');
  assert(!existsSync(ziel + '-2'));
});

test('Links können weder Daten einschleusen noch das Ziel umleiten', t => {
  const {projekt, quelle, ziel, ja, nein} = umgebung(t);
  const alias = ziel + '-alias';
  symlinkSync(projekt, alias, 'junction');
  nein(join(alias, 'leak'));
  assert(!existsSync(join(projekt, 'leak')));
  ja(ziel);
  symlinkSync(ziel, ziel + '-verweis', 'junction');
  nein('--check', ziel + '-verweis');
  renameSync(quelle, quelle + '-alt');
  symlinkSync(quelle + '-alt', quelle, 'junction');
  nein(ziel + '-2');
  rmSync(quelle);
  renameSync(quelle + '-alt', quelle);
  const kopie = join(ziel, 'kern.js');
  rmSync(kopie);
  const ersatz = join(projekt, 'ersatz.js');
  copyFileSync(join(quelle, 'kern.js'), ersatz);
  linkSync(ersatz, kopie);
  nein('--check', ziel);
  rmSync(kopie);
  const datei = join(quelle, 'kern.js');
  rmSync(datei);
  symlinkSync(join(projekt, 'privat.db'), datei);
  nein(ziel + '-2');
  assert(!existsSync(ziel + '-2'));
});
