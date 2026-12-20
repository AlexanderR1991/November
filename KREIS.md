# November und Vera am selben Tisch

> Wem hilft ein Einspruch am nächsten Morgen, wenn die Nacht schon vorbei ist?

Im Tal kommt die letzte Familie erst am Abend zur Deckenausgabe. Vera fragt, ob alle dieselbe Chance hatten. November fragt, wer vor dem Lager wartet, während drinnen eine Decke reserviert bleibt. Das erste Protokoll verbindet [N001 und N262](fragen.tsv). Die strittige Frage bleibt im Entwurf stehen.

## Einen Durchgang lesen

Im Projektordner mit Node.js 24 ausführen. Ein Durchgang endet nach fünf Prüfungen.

```sh
node kreis/lauf.mjs --tag 2026-12-20
node kreis/lauf.mjs --tag 2026-12-20 --json > ../vorher.json
node --test kreis.test.mjs
```

Ohne Tagesangabe gilt das aktuelle UTC-Datum. Derselbe Tag und Datenstand liefern dieselbe Ausgabe. Für die Textfassung und das JSON genügen die Dateien im Repo. Der Aufruf selbst schreibt nur in die Standardausgabe.

## Was die fünf Agenten prüfen

Die [Agenten](kreis/agenten.mjs) sind deterministische Funktionen. Der [Ablauf](kreis/lauf.mjs) beginnt mit der Integritätsprüfung. Scheitert ein Test, bricht der Lauf ab.

| Rolle | Arbeit | Offene Grenze |
| --- | --- | --- |
| Integrität | Prüft die zweisprachigen IDs, die lokale Quellenangabe und die Reihenfolge aller 18 Dialogpfade. Für jeden Fall müssen Ja, Nein und Offen unterschiedliche Antworten auslösen. | Eine gültige Quellenangabe belegt weder die Deutung noch die Übersetzung. |
| Philosophie | Verbindet zwei Fragen aus verschiedenen Themen über eine gemeinsame Wertbezeichnung und schlägt eine Gegenprobe vor. | Ein gleiches Wort kann Verschiedenes meinen. Eine Frist als Gedankenexperiment kann am Fall vorbeigehen. |
| Mathematik | Kontrolliert den gewählten Querverweis zusätzlich mit der [Katalogsuche](CLI.md). Zählt Paare mit Treffern in einer oder beiden Sprachen. | Die Zählung erfasst weder Synonyme noch moralische Qualität. |
| Ethik | Zeigt einen Weg durch die fiktive Anhörung mit einer Gegenstimme. Prüft separat, ob die [Regel](REGELTEST.md) zwei Ja-Stimmen vom Ausschluss einer Person unterscheidet. | Wer ganz aus der Liste fehlt, bleibt im Modell unsichtbar. |
| Design | Sucht im Quelltext nach Sprachwahl, Zeitstopp, Bewegungssteuerung und den früheren Porträt-Einbettungen. | Tastatur, sichtbarer Fokus und kleine Displays brauchen die [Browserprüfung](PRUEFEN.md). |

Vera und November sind redaktionell geschriebene Stimmen. Der Quervergleich nutzt eine Vorlage und einen ausgearbeiteten ersten Dialog. Die Anhörung hat eigene, [verzweigte Texte](dialog.js). Dort stehen auch die fünf Vera-Quellen mit ihrer Commit-ID. Es gibt keinen Modellaufruf, keinen Abgleich mit einem anderen Repo und keine Übertragung von Spielantworten. Eine neue Vera-Fassung wird erst durch eine geprüfte Änderung berücksichtigt.

## Was sich am nächsten Tag ändert

Bei 480 Fragen verbinden gemeinsame Wertbezeichnungen 3.047 themenübergreifende Paare. 2.013 sind in beiden Sprachen auffindbar, 372 nur auf Deutsch und 662 nur auf Englisch. Zwei gemeinsame Werte ergeben ein Paar. Die Reihenfolge springt pro UTC-Tag um 97 Plätze. Bei geändertem Bestand erhöht der Lauf die Schrittweite bei Bedarf, bis sie zur Paarzahl teilerfremd ist. So erreicht der Kalender bei konstantem Bestand jedes Paar vor der ersten Wiederholung. Ausgefallene Tage werden nicht automatisch nachgeholt.

Parallel wechselt die Anhörung täglich den Fall und nach jeweils drei Tagen die Antwort. In neun Tagen treten alle neun deutschen Pfade einmal im Lesetext auf. Die Integritätsprüfung kontrolliert bei jedem Lauf beide Sprachen.

## Den Kreis schließen

1. **Einwand festhalten.** Im ersten Fall kann die gleiche Frist einen Ort benachteiligen. Eine Reservierung kann ein anderes Kind warten lassen. Welcher Schutz bleibt in beiden Varianten? Welchen Preis bezahlt wer?
2. **Eine Bedingung ändern.** Zum Beispiel verschiebt sich nur der Ankunftszeitpunkt. Einen Entwurf und sein Gegenbeispiel privat dokumentieren. Eine geänderte Frage bekommt gemäß [Suchmethode](SUCHE.md) eine eigene ID.
3. **Nachprüfen.** Die JSON-Ausgabe der Ausgangsfassung aufbewahren. Nach der Änderung denselben Tag und dieselben IDs erneut prüfen.

```sh
node kreis/lauf.mjs --vergleich ../vorher.json
node pruefen.mjs
```

Der Vergleich nennt die geänderten Rollenberichte und beide Prüfsummen. Eine weggefallene Wortverbindung bleibt als Befund sichtbar. Fehlen die Fragen oder wechselt der Dialogpfad, stoppt der Vergleich. Die Prüfsumme erfasst die im Lauf aufgeführten Eingabedateien, keine Signatur der Urheberschaft. Keine Änderung der Ausgabe beweist eine Verbesserung. Die Bewertung, die Übernahme in den Bestand und eine mögliche Freigabe bleiben getrennte menschliche Entscheidungen. Der Lauf setzt immer `freigabe: false`.

## Privat betreiben und pausieren

Der [Workflow](.github/workflows/kreis.yml) startet nach Änderungen an seiner eigenen Workflow-Datei, täglich um 05:17 UTC und manuell auf `main` im privaten Originalrepo. Er braucht aktive GitHub Actions. Nach erfolgreicher Prüfung legt er nur die Lesefassung und das JSON als gemeinsames Artefakt für sieben Tage ab. Zugriffsberechtigte des privaten Repos können es lesen. Für längere Vergleiche die Ausgangsdatei separat privat aufbewahren. Es gibt keine automatische Veröffentlichung, keinen Commit und keinen Zugriff auf die private Spielstatistik.

Die Repository-Variable `NOVEMBER_PAUSED` mit dem Wert `true` überspringt neue Aufträge. Einen laufenden Auftrag in Actions abbrechen. Zum Fortsetzen die Variable entfernen oder auf `false` setzen. Lokale Läufe lassen sich mit Strg+C beenden.

[Prüfungen](PRUEFEN.md) · [Forschungsbuch](FORSCHUNG.md) · [Zurück](README.md)
