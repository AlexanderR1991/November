// Ausführen mit Node.js. Die ersten beiden Proben berechnen endliche Modelle.
// Die dritte vergleicht zwei protokollierte Beobachtungen aus diesem Ordner.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 01 · Ein Einspruch braucht einen ganzen Termin, kein Termin ist teilbar.
// Die drei Listen gehören in dieser Reihenfolge zu A, B und C.
function terminplan(wege, belegt = []) {
  if (belegt.length === wege.length) return belegt;
  for (const termin of wege[belegt.length]) {
    if (belegt.includes(termin)) continue;
    const plan = terminplan(wege, [...belegt, termin]);
    if (plan) return plan;
  }
  return null;
}

function einsprueche() {
  const konflikt = [[1], [1], [2, 3]];
  assert.equal(terminplan(konflikt), null);
  assert.deepEqual(terminplan([[1], [1, 2], [2, 3]]), [1, 2, 3]);
  assert.deepEqual(terminplan([[1, 2], [1], [2, 3]]), [2, 1, 3]);
  assert.equal(terminplan([[1], [], [2, 3]]), null);

  // Je ein Bit pro möglicher Verbindung von Person und Termin.
  let einzeln = 0, beidseitig = 0, gemeinsam = 0;
  let konflikthaft = 0, trotzBeidseitigkeit = 0;
  const termine = [1, 2, 3];
  const anzahl = 2 ** 9;
  for (let bits = 0; bits < anzahl; bits++) {
    const wege = [0, 1, 2].map(i =>
      termine.filter((_, j) => bits & (1 << (3 * i + j))));
    const jedePerson = wege.every(liste => liste.length > 0);
    const jederTermin = termine.every(t => wege.some(liste => liste.includes(t)));
    const plan = terminplan(wege);
    if (plan) {
      assert.equal(new Set(plan).size, 3);
      assert.ok(plan.every((t, i) => wege[i].includes(t)));
      gemeinsam++;
    }
    if (jedePerson) {
      einzeln++;
      if (!plan) konflikthaft++;
      if (jederTermin) {
        beidseitig++;
        if (!plan) trotzBeidseitigkeit++;
      }
    }
  }
  assert.deepEqual([einzeln, beidseitig, gemeinsam, konflikthaft, trotzBeidseitigkeit],
    [343, 265, 247, 96, 18]);
  console.log('01 · Drei Einsprüche und drei Termine');
  console.log(`  ${anzahl} Belegungsmuster geprüft. ${gemeinsam} erlauben einen gemeinsamen Plan.`);
  console.log(`  ${einzeln} geben jeder Person eine Option. Davon scheitern ${konflikthaft} gemeinsam.`);
  console.log(`  ${beidseitig} lassen zudem jeden Termin zu. Auch dann scheitern ${trotzBeidseitigkeit}.`);
  console.log('  Die Zahlen zählen Möglichkeiten im Modell. Sie messen keine Häufigkeit im Alltag.');
}

// 02 · Alle Fragen zählen gleich. 0 bedeutet Ablehnung, 4 Zustimmung.
// Die Abstände dienen hier als Modell für Wiedergabe und Übereinstimmung.
function abstand(x, y) {
  assert.ok(x.length > 0 && x.length === y.length);
  let summe = 0;
  for (let j = 0; j < x.length; j++) {
    for (const wert of [x[j], y[j]]) {
      assert.ok(Number.isInteger(wert) && wert >= 0 && wert <= 4);
    }
    summe += Math.abs(x[j] - y[j]);
  }
  return summe / (4 * x.length);
}

function wiedergabe(eigen, wiedergegeben) {
  const V = 1 - abstand(eigen, wiedergegeben);
  const grenzen = [0, 1, 2, 3].map(k => eigen.filter((x, i) => {
    const y = wiedergegeben[i];
    return Math.min(x, y) <= k && k < Math.max(x, y);
  }).length);
  return { V, grenzen };
}

function neuerVollfehler(eigen, vorher, nachher) {
  return eigen.some((x, i) => vorher[i] === x && Math.abs(nachher[i] - x) === 4);
}

function zaehleGegenfaelle(m) {
  // Bei binären Antworten darf jede Skala gespiegelt werden. Deshalb reicht
  // die Null als eigene Antwort. Die zwei Richtungen sind hier identisch.
  const eigen = Array(m).fill(0);
  const muster = Array.from({ length: 2 ** m }, (_, bits) =>
    eigen.map((_, j) => (bits & (1 << j)) ? 4 : 0));
  let treffer = 0;
  for (const vorher of muster) {
    for (const nachher of muster) {
      if (abstand(eigen, nachher) < abstand(eigen, vorher)
          && neuerVollfehler(eigen, vorher, nachher)) treffer++;
    }
  }
  return treffer;
}

function brief() {
  // Reihenfolge der Fragen zum privaten Brief
  // 1. Aushang, 2. Überschrift, 3. Weitergabe
  const a = [0, 0, 0], b = [0, 0, 0];
  const vorher = [4, 4, 0];
  const ohneNeuenFehler = [4, 0, 0], kritisch = [0, 0, 4];
  const K = 1 - abstand(a, b);
  assert.equal(K, 1);
  for (const eigen of [a, b]) {
    const alt = wiedergabe(eigen, vorher);
    const links = wiedergabe(eigen, ohneNeuenFehler);
    const rechts = wiedergabe(eigen, kritisch);
    assert.deepEqual(links, rechts);
    assert.ok(Math.abs(alt.V - 1 / 3) < 1e-12);
    assert.ok(Math.abs(rechts.V - 2 / 3) < 1e-12);
    assert.deepEqual(alt.grenzen, [2, 2, 2, 2]);
    assert.deepEqual(rechts.grenzen, [1, 1, 1, 1]);
    assert.equal(neuerVollfehler(eigen, vorher, ohneNeuenFehler), false);
    assert.equal(neuerVollfehler(eigen, vorher, kritisch), true);
  }
  assert.deepEqual([1, 2, 3].map(zaehleGegenfaelle), [0, 0, 3]);
  console.log('\n02 · Der private Brief');
  console.log('  Je Richtung steigt V von 1/3 auf 2/3. K bleibt 1.');
  console.log('  Beide Verläufe haben je Richtung dieselben Grenzübertritte [2,2,2,2] → [1,1,1,1].');
  console.log('  Nur im zweiten Verlauf wird die Ablehnung der Weitergabe als Zustimmung wiedergegeben.');
  console.log('  Binär (0/4) sind für einen neuen vollen Fehler bei steigendem V mindestens drei Fragen nötig.');
  console.log('  Die Kennzahlen belegen keine Einwilligung.');
}

// 03 · Hier wird nur das gespeicherte Beobachtungspaar geprüft. Die damalige
// Auswertung lässt sich daraus weder erneut ausführen noch verallgemeinern.
function einwilligung() {
  const daten = JSON.parse(readFileSync(new URL('./nein.json', import.meta.url), 'utf8'));
  assert.ok(Array.isArray(daten) && daten.length === 2);
  const [basis, variante] = daten;
  for (const { input, result } of daten) {
    assert.equal(input.kind, 'synthetic');
    assert.deepEqual(input.safeguards, [{ id: 'einwilligung', status: 'fail' }]);
    assert.equal(result.public_score_allowed, false);
  }
  // Den einzigen erlaubten Unterschied nachbauen und die ganze Eingabe prüfen.
  const erwartet = JSON.parse(JSON.stringify(basis.input));
  assert.deepEqual(erwartet.value_profiles, [
    { id: 'A', weights: { a: 1, b: 0 } },
    { id: 'B', weights: { a: 0, b: 1 } },
  ]);
  erwartet.value_profiles[1].weights.b = 0;
  assert.deepEqual(variante.input, erwartet);

  assert.equal(basis.result.status, 'illustrative_only');
  assert.equal(basis.result.safeguard_status, 'blocked');
  assert.equal(variante.result.status, 'invalid_input');
  assert.equal(variante.result.safeguard_status, 'not_assessed');
  console.log('\n03 · Bleibt ein Nein sichtbar?');
  console.log('  Gespeichertes Paar geprüft. Nur Gewicht b in Profil B wechselt von 1 auf 0.');
  console.log('  Einwilligung bleibt fail. Der Schutzstatus wechselt von blocked zu not_assessed.');
  console.log('  Die weite Lesart »Jedes fail erscheint immer als blocked« scheitert an der ungültigen Eingabe.');
  console.log('  Beide Male bleibt public_score_allowed falsch. Kein Beleg für eine Freigabe.');
  console.log('  Geprüft wurden Beobachtungsdaten. Eine erneute Ausführung fand nicht statt.');
}

einsprueche();
brief();
einwilligung();
