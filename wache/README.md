# Die Wache · The Watch

> Ich habe den Brief aufgehoben. Ich dachte, es wäre die Rechnung.
> I kept the letter. I thought it was the bill.

**Privater Prüfstand.** Die vier Geschichten sind fiktiv. Die Entscheidung über Lizenz und Veröffentlichung steht aus.
**Private draft.** All four stories are fictional. No licence or public release has been approved.

## Deutsch

Öffne `index.html` in einem aktuellen Browser. Lass die anderen Dateien im selben Ordner. Der Simulator funktioniert offline, ohne Installation oder Anmeldung. Die Schaltfläche EN wechselt die Sprache auch mitten im Fall.

In der Turnhalle einer Schule hat die Armee nach einem Waffenstillstand eine Unterkunft eingerichtet. Du sitzt auf der zivilen Seite des Tisches. Stell dir vor, du müsstest am Freitag noch einmal zu den Menschen gehen, über die du am Montag entschieden hast.

| Fall | Was steht fest? | Was fehlt? |
| --- | --- | --- |
| Der leere Stuhl | Eine Einladung kam an. | Konnte die Familie sie verstehen? |
| Der zweite Schlüssel | Der Prüfer hat ein eigenes Büro. | Wer schreibt seine Beurteilung? |
| Die offene Akte | Das Foto war für eine interne Prüfung bestimmt. | Gilt die Zustimmung auch für das Publikum? |
| Die letzte Nacht | Die Übergabe ist unterschrieben. | Ist die Familie tatsächlich untergekommen? |

Wähle eine Antwort oder lass sie offen. Lies die Gegenstimme. Wechsle zwischen „Nein“, „Unbekannt“ und „Ja“. Nur die Zusatzbedingung ändert sich. Die Zeugenaussage beschreibt weiterhin den Ausgangsfall. Mit einer neuen Bedingung muss die zweite Antwort erneut gegeben werden. Du kannst dieselbe Antwort behalten und trotzdem der Regel widersprechen.

**Was der Vergleich misst.** Eine aktenbasierte Regel ist einfach zu wiederholen, verlangt keine erneute Aussage und schont damit Menschen, die ihre Geschichte schon erzählt haben. Der Versuch zeigt, wie weit ihre Aussagekraft reicht. Die alte Regel prüft nur den Akteneintrag. Die zweite Regel verlangt zusätzlich eine konkrete Bestätigung. Sie macht mehr Arbeit. Sie kann trotz dieser Arbeit scheitern, etwa wenn alle den Brief verstehen, aber zur selben Zeit arbeiten.

| Akte | Zusatz fehlt | Zusatz unbekannt | Zusatz bestätigt |
| --- | --- | --- | --- |
| Bedingung fehlt | fehlt | fehlt | fehlt |
| Unbekannt | fehlt | ungeklärt | ungeklärt |
| Bestätigt | fehlt | ungeklärt | erfüllt |

Die Tabelle zeigt das Ergebnis der zweiten Regel. Im Spiel ist der Akteneintrag immer bestätigt. In zwei von drei Varianten unterscheiden sich die Regeln. Das sind konstruierte Beispiele, keine beobachteten Häufigkeiten. Aus „Regel erfüllt“ folgt weder eine richtige Entscheidung noch eine Erlaubnis. Das Modell kennt keine echte Lage, trifft keine Einsatzentscheidung und bewertet keine Personen.

**Protokoll.** Die vier Zähler erfassen abgeschlossene Fälle, geänderte Antworten, bewusst offene zweite Antworten und abgeschlossene Fälle mit fehlender oder unbekannter Zusatzbedingung. Die Kategorien können sich überschneiden. Der Einwand gegen die Regel steht getrennt daneben. Die Anwendung versendet nichts. Bis zum Neuladen liegen die Antworten im Arbeitsspeicher der Seite. Das freiwillig gespeicherte Textprotokoll enthält deine Notizen. Verwende nur erfundene Angaben.

**Nachprüfen.** Mit Node.js 24 startet `node --test kern.test.mjs` die Tests. Die Sammlung steht in `faelle.js`, die Regeln in `kern.js`, die Oberfläche in `wache.js` und `wache.css`. Alle neun Belegpaare werden gegen die Tabelle geprüft. Je Fall und Sprache gibt es 27 Kombinationen aus erster Antwort, Zusatzbedingung und zweiter Antwort. Die Tests sagen nichts darüber aus, ob Menschen die Frage als fair erleben.

**Ein guter Gegenentwurf** nennt einen Fall, lässt die Akte unverändert und ändert genau einen Umstand. Zeige, wer dadurch eine andere Frage stellen würde, warum der bisherige Ansatz vertretbar war und welche neue Last deine Korrektur erzeugt. Nutze erfundene Beispiele in beiden Sprachen. Die englische Fassung behält die Fall-ID. Weder echte Beschwerden noch Einsatzdaten gehören in einen Testfall.

## English

Open `index.html` with the other files in the same folder and select EN. No installation, account or network is required. Four civilian hearings follow a ceasefire. A letter, a reviewer’s office, a photograph and a signed handover test what the army can legitimately claim about its care for the people in a school shelter.

Choose a response or leave it open. Listen to the objection. Change one condition. The witness describes the original case throughout. Then answer again. You can stand by your decision and still challenge the rule. Changing the evidence reopens the second response.

The original rule trusts one record, sparing people another interview. The revision requires a second condition. Either negative defeats the test, any remaining unknown leaves it unresolved, and two confirmations meet it. A rule can be met even if everyone works during the hearing. The model issues no operational decisions and scores no people.

The record counts completed cases, changes, deliberately open responses and missing or unknown conditions in completed cases. These counts may overlap. Objections to the rule are listed separately. A downloaded record includes your notes. Reloading clears the current session. Use fictional material only.

Run `node --test kern.test.mjs` with Node.js 24. Tests cover all nine evidence pairs and 27 paths per case in each language. To propose a counterexample, keep the record fixed, vary one condition and explain both the value of the original rule and the burden of your correction. Include matching German and English case IDs. Never include real complaints or operational data.
