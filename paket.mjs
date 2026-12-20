import {createHash} from 'node:crypto';
import {lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve, sep} from 'node:path';

const projekt = realpathSync(import.meta.dirname);
const quelle = join(projekt, 'wache');
const dateien = ['LICENSE', 'README.md', 'faelle.js', 'index.html', 'kern.js', 'kern.test.mjs', 'wache.css', 'wache.js'];
const liste = 'SHA256SUMS';

function grundpfad(pfad) {
  const ziel = resolve(pfad);
  const eltern = dirname(ziel);
  if (realpathSync(eltern) !== eltern) throw Error('Kein Link im Zielpfad erlaubt.');
  const abstand = relative(projekt, ziel);
  if (abstand !== '..' && !abstand.startsWith('..' + sep)) {
    throw Error('Ziel außerhalb des Projekts wählen.');
  }
  return ziel;
}

function eintraege(ordner, erwartet) {
  if (!lstatSync(ordner).isDirectory()) throw Error('Ordner erwartet, kein Link.');
  const gefunden = readdirSync(ordner);
  if (gefunden.length !== erwartet.length || !erwartet.every(name => gefunden.includes(name))) {
    throw Error('In ' + ordner + ' fehlen Dateien oder es gibt zusätzliche Einträge.');
  }
}

function lies(ordner, name) {
  const pfad = join(ordner, name);
  const info = lstatSync(pfad);
  if (!info.isFile() || info.nlink !== 1) throw Error('Reguläre Datei ohne Verknüpfungen erwartet: ' + name);
  return readFileSync(pfad);
}

function bestand() {
  eintraege(quelle, dateien);
  const daten = new Map(dateien.map(name => [name, lies(quelle, name)]));
  const summen = [...daten].map(([name, bytes]) =>
    createHash('sha256').update(bytes).digest('hex') + '  ' + name + '\n'
  ).join('');
  daten.set(liste, Buffer.from(summen));
  return daten;
}

function pruefe(ziel) {
  const erwartet = bestand();
  eintraege(ziel, [...erwartet.keys()]);
  for (const [name, bytes] of erwartet) {
    if (!lies(ziel, name).equals(bytes)) throw Error('Abweichung bei ' + name);
  }
}

function main(args) {
  const nurPruefen = args[0] === '--check';
  if (nurPruefen) args.shift();
  if (args.length !== 1 || !args[0].trim() || args[0].startsWith('-')) {
    throw Error('Aufruf: node paket.mjs [--check] ZIELORDNER');
  }
  const ziel = grundpfad(args[0]);
  if (!nurPruefen) {
    const daten = bestand();
    mkdirSync(ziel, {mode: 0o700});
    for (const [name, bytes] of daten) {
      writeFileSync(join(ziel, name), bytes, {flag: 'wx', mode: 0o600});
    }
  }
  pruefe(ziel);
  console.log('Wache-Paket geprüft. ' + dateien.length + ' Dateien und ' + liste + ' stimmen mit der Quelle überein.');
}

try {
  main(process.argv.slice(2));
} catch (fehler) {
  console.error(fehler.message);
  process.exitCode = 1;
}
