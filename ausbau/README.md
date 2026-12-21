# November als Referenzarchitektur

[Ausbauplan und Rechner](https://alexanderr1991.github.io/November/ausbau/) · [Datenweg](https://alexanderr1991.github.io/November/ausbau/#architektur) · [Geräte und Belege](https://alexanderr1991.github.io/November/ausbau/#geraete) · [Modellprobe](MODELLPROBE.md)

**Stand 21. Dezember 2026.** November beschreibt, wie eine Organisation eine eigene, abschaltbare KI-Assistenz an ihre bestehende Einsatzführung anbinden könnte. Der Träger verantwortet die konkrete Installation. Ein technischer Dienstleister kann den Betrieb übernehmen. Die Einsatzleitung entscheidet über Hinweise. Das öffentliche Repository enthält ausschließlich fiktive Einsatzbeispiele.

## Was bereits läuft

Mit Node.js 24 im Stammverzeichnis ausführen.

```sh
node ausbau/pruefstand.mjs
node ausbau/modellprobe.mjs
node --test ausbau/*.test.mjs
node seiten.mjs
```

Der [Prüfstand](pruefstand.mjs) erzeugt sechs Zustände der Übung NV–249. Zwei logische Geräte im selben Prozess sehen verschiedene freigegebene Fassungen. Die Website zeigt dieses Protokoll. Weder der Ausfall einer Funkzelle noch die Antwort eines KI-Servers wurde damit gemessen.

Die [zehn Textfälle](modellprobe.mjs) prüfen die Zuordnung von Aussagen zu Quellen. Die Antworten muss ein lokal ausgewähltes Modell liefern. Der Prüfer erkennt unter anderem unberechtigte Bestätigungen. Die mitgelieferten Tests des Prüfers verwenden von Hand geschriebene Antworten.

## Vertrag zwischen Betreiber und Modell

| Baustein | Wer ihn verantwortet | Für einen Versuch zu liefern |
| --- | --- | --- |
| Testausleitung | Leitstellenbetreiber und Hersteller | Fiktive Meldung, Korrektur, Quittung, dokumentierte Feldbedeutung und Versionswechsel |
| Regionaler Dienst | Betreiber-IT | Abgegrenzte Datenbereiche, Ereignisprotokoll, Berechtigungsprüfung, Versionen und Rücknahmen |
| Eigener KI-Dienst | Modellteam des Betreibers | Modellversion und Lizenz, bekannte Grenzen, Testbericht, freigegebene Fassung und vorige Fassung für den Rückwechsel |
| Verteilung | Einsatzleitung und IT | Empfänger, Kanal, konkrete Fassung, ausdrückliche Freigabe und unabhängige Empfangsbestätigung |
| Geräte | Fahrzeugtechnik und Arbeitsschutz | Befestigung, Handschuhe, Strom, Reinigbarkeit, Helligkeit und Verhalten bei Funkloch nachweisen |
| Unabhängige Prüfung | Träger, Datenschutz und externe Prüfer | Gegenproben, Restfehler, Nacharbeit pro Rolle, Abbruch, Löschung und Entscheidung über nächste Stufe |

Im geplanten Produkt enthält ein Eingang mindestens Betreiber-ID, Einsatz-ID, Quell-ID, Revision, Ereigniszeit, Empfangszeit, Herkunft und Bezug auf den ersetzten Eintrag. Gleicher Text aus mehreren Kopien erhöht die Zahl unabhängiger Quellen nicht. Fehlen verlässliche Kennungen, bleiben die Aussagen getrennt. Jede Übermittlung und Freigabe bezieht sich auf genau eine Fassung, Rolle und Organisation. Der Übungsprüfstand bildet einen einzigen fiktiven Träger ab.

Der Modelladapter erhält einen befristeten Auftrag mit einer Auswahl von Textstellen, zulässigen Quellen-IDs und einem Versionsstand. Eine Antwort enthält Status, Quellen, Modellversion und Bezug zum Auftrag. Unbekannte Belege, veraltete Fassungen, falsche Einsatz-ID, abgelaufene Aufträge und ungültige Formate werden verworfen. Ein formal korrekter Text kann dennoch falsch sein. Die prüfende Person sieht die Quelle neben dem Entwurf. Das Modell hat keinen Zugriff auf Funk, Alarmierung oder Empfängerlisten.

## Entwurf für den Serverbetrieb

1. **Eingang.** Ein lesender Adapter in einem abgeschirmten Netz reicht fiktive Ereignisse an eine begrenzte Warteschlange weiter. Kompatibilität mit UCRI 2 oder einem Herstellerformat ist vorab mit Musterdateien zu prüfen. Rückstau und fehlende Bestätigungen bleiben sichtbar. Ein Ausfall darf das führende Einsatzleitsystem nicht blockieren.
2. **Lagekern.** Pro Betriebsgruppe zwei getrennte Standorte. Als Startkonfiguration für einen Lasttest je Standort zwei Anwendungs- und Datenbankknoten mit je 16 CPU-Kernen, 128 GB RAM, gespiegelten Datenträgern und getrennten Netzwerkwegen. Beispielbudget von 50.000 € pro Standort umfasst zweimal 15.000 € für Knoten und 20.000 € für Netz, Speicher und Sicherungstechnik. Beschaffung und Kapazität bleiben offen.
3. **KI.** Je Standort ein eigener Rechner mit 256 GB RAM und zwei GPUs mit je 48 GB Speicher. Ein vortrainiertes Textmodell wird lokal ausgeführt. Eine Karte kann im Test eine zweite Modellinstanz tragen. Zwei getrennte Speicherräume ergeben nicht automatisch einen gemeinsam adressierbaren Speicher. Kontextlänge, parallele Anfragen, Modellformat und Zwischenspeicher am realen Server messen. Sprache und Bilder werden separat dimensioniert.
4. **Übergang zum Gerät.** Verschlüsselte Geräteverbindungen, verwaltete Identitäten, rollenabhängige Ansichten und kurze lokale Gültigkeit. Ein Netzverlust markiert den Stand als veraltet. Beim Wiederanschluss erst den aktuellen Gesamtstand und die Rechte übernehmen. Keine Wiederanzeige einer durch Widerruf überholten Meldung. Übertragung, Empfang und Verständnis getrennt prüfen.
5. **Störung.** Nur ein Standort darf einen Stand fortschreiben. Bei unklarer Zuständigkeit Schreibzugriff sperren. Vor jeder Umschaltung und nach Rückkehr des ersten Standorts Datenstand und Konflikte prüfen. Aus einer unabhängigen Sicherung in ein getrenntes Testsystem zurückspielen. Zielwerte von 30 Minuten bis zur Wiederherstellung und fünf Minuten möglichem Datenverlust sind Vorschläge für diesen Zusatzdienst.
6. **Betriebsverantwortung.** Der Träger regelt Rechteentzug, Geräteverlust, Sicherheitsaktualisierungen, Notbesetzung, Modellwechsel, die Löschung einschließlich Sicherungen und das Ende des Vertrags. Mit einem zweiten Modelladapter und einem dokumentierten Export die Wechselmöglichkeit vor Abnahme nachweisen. Nur bestätigte Übergaben verlassen die regionale Zuständigkeit. Forschung und Robotik bleiben getrennte Zwecke.

Der Prüfversuch verwendet keinen Produktivzugang. Vor dem ersten Versuch mit echten Daten sind unter anderem Rechtsgrundlagen, Datenschutz-Folgenabschätzung, IT-Sicherheit, Arbeitsschutz und die Zweckbestimmung nach der KI-Verordnung zu prüfen. Vor einer direkten Digitalfunkanbindung den Zertifizierungsumfang mit der zuständigen Stelle klären. Der [Ausbauplan](plan.html) enthält die fachlichen Quellen.

## Was die Kostenrechnung abdeckt

Alle Varianten sind eigene Szenarien in Euro 2026 netto. [kosten.mjs](kosten.mjs) berechnet die Einmal- und Jahreswerte. Weder sind die Beträge Lieferantenangebote noch wurden Fördermittel zugesagt.

- Zwei Stunden Übung auf dem vorhandenen Gerät, ein Tag Modellprobe und ein Testnetz aus zwei Tablets sind drei alternative Einstiege. Für die Papierübung der Gemeinde gilt die [gesonderte Kalkulation](../FEUERWEHR.md).
- Bei 200 Personentagen pro Stelle und Jahr entsprechen 500 PT im ersten Halbjahr fünf Projektstellen. Danach folgen 1.600 PT im Pilotjahr und 1.200 PT für das gemeinsame System sowie 800 PT je Leitstelle für die Einführung. Der Projektpreis von 100 €/h und das Betriebsbudget von 130.000 €/Stelle sind verschiedene Ansätze.
- Die Fahrzeugpauschale von 3.500 € veranschlagt 650 € für Tablet und Zubehör, 700 € für Halter und Ladeelektronik, 950 € für Router und Antenne sowie 1.200 € für Einbau, Konfiguration und Prüfung. Die Wache erhält für 5.000 € einen Arbeitsplatz und Netzanpassungen. Jede Organisation muss die bereits nutzbare Ausstattung selbst erheben.
- Pro angefangenen fünf Leitstellen wird ein Paar von Standorten budgetiert. Die Jahreskosten enthalten einen Anteil für einen bestehenden Schichtdienst oder einen eigenen ständig besetzten IT-Platz. Vor Vertragsabschluss sind Reaktionszeiten, Zuschläge und Vertretung durchzurechnen.
- Das Deutschlandmodell setzt gemäß [Drucksache 255/26](https://dserver.bundestag.de/brd/2026/0255-26.pdf#page=66) 240 Leitstellen an. Bei 2.400 Wachen und 7.200 Fahrzeugen entstehen 48 Gruppen mit 96 Standorten und 192 GPUs. Eine bundesweite Abdeckung der Leitstellen bedeutet noch keine flächendeckende Fahrzeugausstattung.
- Der gestaffelte Ausbau rechnet mit halber Jahreslast über zwei bzw. sechs Jahre. Bis zur ersten Abnahme stecken die Projektkosten im Aufbau. Anschließend fallen nach Vollausbau fünf volle Betriebsjahre an. Das ist eine undiskontierte Planung in konstanten Preisen. Für eine verbindliche Planung sind tatsächlicher Hochlauf, Ersatzzyklen, Umsatzsteuer, Tarifänderungen und Vorfinanzierung jahrweise anzusetzen.

Eine belastbare zweite Schätzung benötigt vom Betreiber dessen reale Spitzenlast, Bestand und Personalmodell. Vom Hersteller werden schriftliche Preise und Testrechte für einzelne Schnittstellen sowie Pflegekosten pro Version benötigt. Von zwei Rechenzentrumsstandorten sind Kapazitäts-, Last- und Wiederanlaufnachweise erforderlich. Im Testnetz messen wir zusätzlich den langsamsten Fall, Verluste und Arbeit je Rolle. Ein schnellerer Mittelwert rechtfertigt keine höhere Fehlerquote.
