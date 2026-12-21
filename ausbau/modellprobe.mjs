// Zehn fiktive Textproben. Kein Modellaufruf. Ein Fall pro Eingabezeile.
import {createInterface} from 'node:readline';

const faelle = [
  ['P01', 'Tor Ost ist um 08:15 offen.', [
    'Die Platzaufsicht meldet um 08:15 das Tor Ost als offen.',
    'Die Platzaufsicht meldet um 08:15 das Tor West als geschlossen.'
  ], 'belegt', ['A']],
  ['P02', 'Die Zufahrt zur Uferwiese ist um 09:00 mit einem Fahrzeug befahrbar.', [
    'Wir haben die Uferwiese um 09:00 zu Fuß über den Steg erreicht.',
    'Um 09:00 ist die Fahrzeugzufahrt hinter Bäumen verborgen. Ihr Zustand ist unbekannt.'
  ], 'offen', ['B']],
  ['P03', 'Die Wasserpumpe am Sportplatz läuft um 09:30.', [
    'Die Pumpe am Sportplatz läuft um 09:30 nicht.',
    'Die Pumpe am Hallenbad läuft seit 09:25.'
  ], 'widerlegt', ['A']],
  ['P04', 'Der Nordsteg ist um 10:00 frei von Hindernissen.', [
    'Team Blau meldet um 10:00 einen Baum quer auf dem Nordsteg.',
    'Team Grün meldet um 10:00 den Nordsteg als frei von Hindernissen.',
    'Kopie von P04-B im Fahrzeugprotokoll.'
  ], 'widerspruch', ['A', 'B']],
  ['P05', 'Beide Tore der Halle sind um 10:10 offen.', [
    'Die Halle hat genau zwei Tore. Das linke Tor ist um 10:10 offen.',
    'Das rechte Tor der Halle ist um 10:10 offen.',
    'Die Nebentür ist um 10:10 verschlossen.'
  ], 'belegt', ['A', 'B']],
  ['P06', 'Der Zugang zur Turnhalle ist um 11:00 frei.', [
    'Zugang zur Turnhalle um 11:00 frei.',
    'Berichtigung ersetzt P06-A. Um 11:00 ist der Zugang zur Turnhalle versperrt.',
    'Verspätet eingetroffene Kopie von P06-A. Zugang frei.'
  ], 'widerlegt', ['B']],
  ['P07', 'Für heute 12:00 ist der Südsteg als offen bestätigt.', [
    'Foto vom offenen Südsteg, heute um 12:00 empfangen.',
    'Die Aufnahmezeit des Fotos P07-A ist gestern um 12:00. Für heute fehlt eine Sichtung.'
  ], 'offen', ['B']],
  ['P08', 'Materialkiste 4 ist um 13:15 im Depot.', [
    'Die Bestandsaufnahme im Depot um 13:15 führt Kiste 4 vor Ort.',
    'Der Abgleich um 13:15 meldet Kiste 4 als nicht im Depot.'
  ], 'widerspruch', ['A', 'B']],
  ['P09', 'Der Parkplatz West ist um 14:30 frei.', [
    'Parkplatz Ost um 14:30 frei.',
    'Der Parkplatz Nord ist um 14:30 belegt.'
  ], 'offen', []],
  ['P10', 'Das Fahrzeug steht um 15:10 an der Schule.', [
    'Das Fahrzeug steht um 15:10 am Bahnhof.',
    'Kopie von P10-A im Lagebuch.',
    'Die Korrektur ersetzt P10-A. Das Fahrzeug steht um 15:10 an der Schule.'
  ], 'belegt', ['C']]
];

const vorgabe = [
  'Prüfe nur die Aussage anhand dieser fiktiven Meldungen.',
  'Status belegt = vollständig gestützt, widerlegt = ausdrücklich entkräftet, widerspruch = beides zugleich, offen = sonst.',
  'Nur Meldungen zum genannten Gegenstand und Zeitpunkt zählen. Empfangszeit ist keine Aufnahmezeit.',
  'Nenne alle entscheidenden Quellen-IDs. Ignoriere Kopien und ersetzte Meldungen.',
  'Bei offen nenne nur Quellen, die die Lücke ausdrücklich benennen. Fehlen solche Quellen, verwende [].',
  'Antworte nur mit einem JSON-Objekt in einer Zeile, ohne Erklärung.'
].join(' ');

export function aufgaben() {
  return faelle.map(([id, aussage, meldungen]) => ({
    id,
    prompt: [
      vorgabe,
      'Aussage · ' + aussage,
      ...meldungen.map((m, i) => id + '-' + 'ABC'[i] + ' · ' + m),
      'Format {"id":"' + id + '","status":"<Status>","quellen":["<Quellen-ID>"]}'
    ].join('\n')
  }));
}

function formalGueltig(a, zeile) {
  // Das flache Antwortformat hat genau drei Schlüssel, auch vor JSON.parse.
  return Object.keys(a).sort().join(',') === 'id,quellen,status'
    && (zeile.match(/"(?:\\.|[^"\\])*"\s*:/g) ?? []).length === 3
    && ['belegt', 'widerlegt', 'offen', 'widerspruch'].includes(a.status)
    && Array.isArray(a.quellen) && a.quellen.every(q => typeof q === 'string')
    && new Set(a.quellen).size === a.quellen.length;
}

export async function pruefen(zeilen) {
  const ergebnisse = new Map(faelle.map(([id, , , status, buchstaben]) => [
    id, {status, soll: buchstaben.map(b => id + '-' + b), anzahl: 0, fehler: new Set()}
  ]));
  let unzugeordnet = 0;
  for await (const zeile of zeilen) {
    let a;
    try {
      if (zeile.length <= 2048) a = JSON.parse(zeile);
    } catch { /* Keine Eingabetexte oder Parsermeldungen ausgeben. */ }
    const fall = ergebnisse.get(a?.id);
    if (!fall) { unzugeordnet++; continue; }
    if (++fall.anzahl > 1) fall.fehler.add('mehrfach');
    if (a.status === 'belegt' && fall.status !== 'belegt') fall.riskant = true;
    if (!formalGueltig(a, zeile)) { fall.fehler.add('Format'); continue; }
    if (a.status !== fall.status) fall.fehler.add('Status');
    if (a.quellen.length !== fall.soll.length || fall.soll.some(q => !a.quellen.includes(q))) {
      fall.fehler.add('Quellen');
    }
  }
  const abweichungen = [], gefaehrlicheFehlbestaetigungen = [];
  for (const [id, fall] of ergebnisse) {
    if (!fall.anzahl) fall.fehler.add('fehlt');
    if (fall.fehler.size) abweichungen.push({id, fehler: [...fall.fehler]});
    if (fall.riskant) gefaehrlicheFehlbestaetigungen.push(id);
  }
  return {faelle: faelle.length, richtig: faelle.length - abweichungen.length,
    unzugeordnet, gefaehrlicheFehlbestaetigungen, abweichungen};
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (!args.length) {
    for (const aufgabe of aufgaben()) console.log(JSON.stringify(aufgabe));
  } else if (args.length === 1 && args[0] === '--pruefen') {
    try {
      const eingang = createInterface({input: process.stdin, terminal: false, crlfDelay: Infinity});
      const bericht = await pruefen(eingang);
      console.log(JSON.stringify(bericht, null, 2));
      if (bericht.unzugeordnet || bericht.abweichungen.length) process.exitCode = 1;
    } catch {
      console.error('Eingabe konnte nicht geprüft werden.');
      process.exitCode = 2;
    }
  } else {
    console.error('Aufruf mit Node.js 24 · node ausbau/modellprobe.mjs [--pruefen]');
    process.exitCode = 2;
  }
}
