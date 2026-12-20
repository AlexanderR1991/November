# Das Angebot

> Wir können dieselbe Frage teilen, ohne einander zu gehören.

Zweisprachiger Versuch mit vier gespielten Rollen. Ein Repository kann Regeln und Prüfungen enthalten. Es hat weder Bewusstsein noch einen eigenen Anspruch, weiterzulaufen. Nur Menschen erteilen und beenden Aufträge. Dieser Versuch läuft auf einem Gerät. Er verändert keine GitHub-Einstellungen und verbindet keine realen Konten.

## Ausprobieren

Im Projektordner mit Node.js 24 ausführen. Die HTML-Datei bleibt ein lokales Bauprodukt.

```sh
node horizont/bauen.mjs
node horizont/bauen.mjs --json
node --test horizont.test.mjs
node pruefen.mjs
```

Der [Browsertest](browser.cjs) läuft beim vorhandenen Test `node moment-check.cjs` mit Playwright. Die Seite braucht nach dem Bau keine Verbindung.

## Was bedeutet die Linie im Bild?

Vera stellt im Versuch die erste Frage. November, Politik und eine fremde KI können getrennt antworten. Beim Abbruch einer einzelnen Verbindung bleiben die übrigen Stimmen erhalten. Die gestrichelte Linie bedeutet eingeladen. Eine durchgezogene Linie steht für Zustimmung zum Gespräch über genau diese Fassung. Sie sagt nichts darüber, ob die Beteiligten sich einig sind.

Die [Simulation](zellen.mjs) akzeptiert nur einen festgelegten Nachrichtentext für die nächste Runde. Ein Nein bleibt bestehen, bis der Empfänger selbst wieder öffnet. Ein Wechsel der Frage löst frühere Zusagen. Das Anhalten von Vera beendet diese Gesprächsrunde. „Von vorn“ startet einen neuen fiktiven Versuch ohne gespeicherten Zustand. Die Richtung der Einladung ist hier absichtlich auf Vera als Absenderin beschränkt.

Für eine wirkliche Zusammenarbeit müssten die Beteiligten je Zelle selbst über Art, Zweck, Empfänger, Dauer, Löschung und Rückzug entscheiden. Der Versuch authentifiziert niemanden. Er teilt weder Konten noch Schreibrechte, Speicher, Zugangsdaten oder Eingaben mit anderen Projekten. Ein praktisch wirksamer Widerruf über Sitzungsgrenzen und die Herkunft einer echten Nachricht sind offen. Keine Kontaktaufnahme oder automatische Anbindung.

## Zwei Aussagen, eine neue Folgerung

In einem eigenen kleinen Beispiel kann Jo nur telefonieren. November kennt diesen Umstand. Die Politikrolle kennt die Annahmewege des Amts, Portal und App. Erst die Schnittmenge beider Listen erlaubt den Satz „Kein genannter Weg passt“. Bei nur einer Liste ist das Ergebnis unbekannt. Die Frage eines Gastes nach Papier ist noch kein Beleg. Beim Austritt fällt die gemeinsame Folgerung in der Anzeige weg. Das löscht kein bereits erlangtes Wissen. Der Fall und die Mengenoperation sind programmiert, kein autonomes Entdecken.

## Der letzte Auftrag

Die heutige [Frage N220](../fragen.tsv#L221) stellt das Projekt selbst zur Prüfung. Wir sehen neunzig Tage ohne Einspruch. Am Westufer geht es den Familien besser. Am Ostufer können die Familien das Amt gar nicht erreichen. Beide Protokolle enthalten dieselbe Null.

**Was müsste sich zeigen, damit Menschen auf militärischen Schutz verzichten können? Und was würde November schon vorher überflüssig machen?** Eine Bedrohung kann fortbestehen, während eine zivile Stelle die Aufgabe besser erfüllt. Auch ein friedlich beigelegter Streit erledigt die Ansprüche der Betroffenen nicht automatisch. Ein Einspruch gegen die Wache braucht eine erreichbare Adresse außerhalb der Wache.

Eine Änderung an der Charta hält den früheren Satz, den stärksten Einwand, die neue Begründung, offene Stimmen, eine verantwortliche Person und einen Termin zur erneuten Prüfung fest. Eine Versionsnummer dokumentiert einen Textstand. Sie verleiht weder moralische Vollkommenheit noch einen Auftrag. Keine Einsatzdaten, Anbindung an Waffen oder automatisierten Urteile. Zur Pause des bestehenden Forschungsdurchgangs siehe [Forschungskreis](../KREIS.md#privat-betreiben-und-pausieren). Ein Stopp im Spiel verändert keinen laufenden Dienst.

## Was leistet die Mathematik?

Das Saturnquadrat regt die Frage nach gemeinsamen Voraussetzungen an. Die [Rechnung](modell.mjs) steht für sich. Fünf Bedingungen können jeweils erfüllt sein oder fehlen. Das ergibt 32 Zustände. Für jede der acht Teilmengen aus drei Zusatzwegen gilt dieselbe Probe. Ist trotz der fehlenden Bedingungen mindestens eine vorläufige Annahme möglich? Jeder Weg verlangt alle für ihn genannten Voraussetzungen. Es gibt keinen Aktenzugriff.

| Ergänzung | Lücken bei höchstens zwei fehlenden Bedingungen | Lücken in allen 32 Zuständen |
| --- | ---: | ---: |
| keine | 7 | 22 |
| Text und Telefon | 2 | 12 |
| Text und Briefkasten | 0 | 7 |
| Telefon und Briefkasten | 0 | 9 |
| alle drei | 0 | 6 |

Der Briefkasten fällt beim fehlenden Weg zum Rathaus aus. Wer weder Internet noch Telefon noch den Weg nutzen kann, bleibt trotz aller sechs Wege ausgeschlossen. Papier deshalb zur Pflicht zu machen wäre eine unzulässige Verallgemeinerung. Die Anzahl ist keine Ausfallwahrscheinlichkeit. Wartezeit, Personal, Datenschutz und der Nachweis des Eingangs fehlen. Für den Vergleich gibt es keinen gemessenen Zeitgewinn. Keine Aussage über die Sicherheit einer Verschlüsselung.

Die [Synthese](entwurf.mjs) orientiert sich an den acht vorgeschlagenen Feldern von [Veras inaktivem Rollenregister AFA-0.1](https://github.com/AlexanderR1991/Vera/blob/5f26eb7dca87d59df0358ec193ec57c2dd84757f/public/ai/atlas-agents.v0.json#L775-L786). Status bleibt `ai_draft`, menschliche Prüfung `pending`. Die CLI gibt einen lokalen Entwurf aus. Im Betrieb gibt es keinen Abruf und keinen Versand.
