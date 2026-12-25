# November als Referenzarchitektur

[Ausbauplan und Rechner](https://alexanderr1991.github.io/November/ausbau/) · [Datenweg](https://alexanderr1991.github.io/November/ausbau/#architektur) · [Geräte und Belege](https://alexanderr1991.github.io/November/ausbau/#geraete) · [Modellprobe](MODELLPROBE.md)

**Stand 24. Dezember 2026.** November beschreibt, wie eine Organisation eine eigene, abschaltbare KI-Assistenz an ihre bestehende Einsatzführung anbinden könnte. Der Träger verantwortet die konkrete Installation. Ein technischer Dienstleister kann den Betrieb übernehmen. Die Einsatzleitung entscheidet über Hinweise. Das öffentliche Repository enthält ausschließlich fiktive Einsatzbeispiele.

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
2. **Lagekern.** Zwei getrennte Rechenzentren je Betriebsgruppe. Je Standort 120.000 € für redundante Anwendungs- und Datenbankknoten, gespiegelte Datenträger, Netz und Sicherung. Ein getrennter Datenbereich je Träger verhindert, dass aus gemeinsamer Rechenleistung automatisch gemeinsame Leserechte werden.
3. **KI.** Je Standort zunächst zwei Server mit je vier GPUs. Das Modell verarbeitet freigegebene Ausschnitte. Spracherkennung und Textmodell parallel unter Last messen. Ein Textentwurf alle zehn Sekunden für je zehn Fälle ergibt eine Anfrage pro Sekunde. Nach Standortausfall 30 Minuten mit 800 Eingabe- und 80 Ausgabetoken pro Sekunde testen, dann dreifache Last. Latenz, Warteschlange und verworfene Entwürfe ausweisen. Keine unbestätigten Ergebnisse vorlesen.
4. **Übergang zum Gerät.** Verschlüsselte Geräteverbindungen, verwaltete Identitäten, rollenabhängige Ansichten und kurze lokale Gültigkeit. Ein Netzverlust markiert den Stand als veraltet. Beim Wiederanschluss erst den aktuellen Gesamtstand und die Rechte übernehmen. Keine Wiederanzeige einer durch Widerruf überholten Meldung. Übertragung, Empfang und Verständnis getrennt prüfen.
5. **Störung.** Nur ein Standort darf einen Stand fortschreiben. Bei unklarer Zuständigkeit Schreibzugriff sperren. Vor jeder Umschaltung und nach Rückkehr des ersten Standorts Datenstand und Konflikte prüfen. Aus einer unabhängigen Sicherung in ein getrenntes Testsystem zurückspielen. Zielwerte von 30 Minuten bis zur Wiederherstellung und fünf Minuten möglichem Datenverlust sind Vorschläge für diesen Zusatzdienst.
6. **Betriebsverantwortung.** Der Träger regelt Rechteentzug, Geräteverlust, Sicherheitsaktualisierungen, Notbesetzung, Modellwechsel, die Löschung einschließlich Sicherungen und das Ende des Vertrags. Mit einem zweiten Modelladapter und einem dokumentierten Export die Wechselmöglichkeit vor Abnahme nachweisen. Nur bestätigte Übergaben verlassen die regionale Zuständigkeit. Forschung und Robotik bleiben getrennte Zwecke.

Der Prüfversuch verwendet keinen Produktivzugang. Vor dem ersten Versuch mit echten Daten sind unter anderem Rechtsgrundlagen, Datenschutz-Folgenabschätzung, IT-Sicherheit, Arbeitsschutz und die Zweckbestimmung nach der KI-Verordnung zu prüfen. Vor einer direkten Digitalfunkanbindung den Zertifizierungsumfang mit der zuständigen Stelle klären. Der [Ausbauplan](plan.html) enthält die fachlichen Quellen.

## Was die Kostenrechnung abdeckt

[kosten.mjs](kosten.mjs) berechnet drei alternative Projekte in Euro 2026 netto. Die Referenzwerte sind Planwerte. Vergleichsquellen sind [Sachsens fünf Regionalleitstellen](https://www.bevoelkerungsschutz.sachsen.de/notfall-notruf-3974.html), die [Vergabeobergrenze der Universität Koblenz](https://oeffentlichevergabe.de/api/notices/3fb45313-8175-49df-b975-0f03ac2e2244?format=pdf) und [DFG-Personalmittel](https://www.dfg.de/resource/blob/368644/60-12-2026-de.pdf). Die Vergabe begrenzt drei Server auf zusammen 420.168 € netto. Unser Ansatz von 140.000 € je Komplettserver braucht ein eigenes Angebot.

- **Landesversuch Sachsen.** Fünf Testzugänge, zehn Wachen, 30 Fahrzeuge und 90 Audio-Sets. Aufbau 6.533.500 € plus 25 % Reserve. Parallel zur Entwicklung laufen zwei Jahre Testbetrieb zu jährlich 2.647.458 €. Summe 13.461.791 €, darin 2.855.320 € direkte KI-Kosten. Anteile am gemeinsam genutzten Netz werden nicht nochmals der KI zugerechnet.
- **Personal.** 5.100 Entwicklungstage zu 800 € plus 500 Tage Freistellung zu 480 €. Daneben zwölf Stellen im Betrieb zu 130.000 € pro Jahr für Plattform, Modellprüfung, örtliche IT und Produktpflege. 24/7-Erstannahme über bestehenden Dienst für 180.000 € jährlich oder eigener Platz mit 6,5 Stellen. Der DFG-Wert von 88.200 € für eine Postdoc-Stelle ist ein Vergleich für Arbeitgeberkosten. Arbeitsplatz und Gemeinkosten sind eigene Aufschläge.
- Die Fahrzeugpauschale von 3.500 € veranschlagt 650 € für Tablet und Zubehör, 700 € für Halter und Ladeelektronik, 950 € für Router und Antenne sowie 1.200 € für Einbau, Konfiguration und Prüfung. Die Wache erhält für 5.000 € einen Arbeitsplatz und Netzanpassungen. Jede Organisation muss die bereits nutzbare Ausstattung selbst erheben.
- **Infrastruktur.** Je fünf Leitstellen ein Standortpaar, national mindestens 16 Paare. Modellhaft 2,5 kW je KI-Server und 1,5 kW Grundlast je Standort, jeweils × 8.760 h × PUE 1,4. Im Versuch ergeben sich für die KI 122.640 kWh im Jahr. 20 % des Serverpreises jährlich für Support und Erneuerung. Tatsächliche Last, Rackleistung, Kühlung und Ersatzzyklen vor Beschaffung erheben.
- **Größenvergleich.** Der Landesverbund mit 50 Wachen und 150 Fahrzeugen kostet im Modell 35.838.773 €. Deutschland mit 240 Leitstellen, 2.000 Rettungswachen und rund 22.000 Fahrzeugen nach [Drucksache 255/26](https://dserver.bundestag.de/brd/2026/0255-26.pdf#page=54) kommt mit 48 Gruppen, 96 Standorten und 768 GPUs auf 1.769.811.972 €. Das ist keine Inventarliste. Die Standorte sind logische Betriebsorte und können vorhandene Rechenzentren nutzen.
- Der gestaffelte Ausbau rechnet mit halber Jahreslast über zwei bzw. sechs Jahre. Bis zur ersten Abnahme stecken die Projektkosten im Aufbau. Anschließend fallen nach Vollausbau fünf volle Betriebsjahre an. Das ist eine undiskontierte Planung in konstanten Preisen. Für eine verbindliche Planung sind tatsächlicher Hochlauf, Ersatzzyklen, Umsatzsteuer, Tarifänderungen und Vorfinanzierung jahrweise anzusetzen.

### [Deutschland mit getrennten Betriebsgruppen je Land](https://alexanderr1991.github.io/November/ausbau/?stufe=bund&laender=1#kosten)

Die bundesweite Rechnung verwendet `max(16, ceil(Leitstellen / 5))`. Die Variante `kosten({...vorgabe('bund'),laender:true})` teilt die Leitstellen zunächst gleichmäßig auf 16 fiktive Länder auf. Den Rest erhalten die ersten Länder, je eine Leitstelle. Ab 32 Leitstellen geben die ersten acht Länder je eine an die letzten acht ab. Für jedes Land wird die Zahl der Leitstellen durch fünf geteilt und einzeln aufgerundet. Die Summe ergibt den Bedarf an Betriebsgruppen. Die Verteilung ist ein Beispiel. Für die Planung sind die tatsächlichen Landeszahlen und Lastprofile einzusetzen.

Bei 240 Leitstellen ergeben acht Länder mit je 14 und acht mit je 16 Leitstellen insgesamt 8 × 3 + 8 × 4 = 56 Gruppen. Das Modell sieht dafür 112 Standorte, 224 KI-Server, 896 GPUs und 554 Vollzeitstellen vor.

| Planwert in Euro netto 2026 | 48 Gruppen bundesweit | 56 Gruppen nach Ländern | Mehrkosten |
| --- | ---: | ---: | ---: |
| Aufbau inkl. Reserve | 526.762.500 | 537.262.500 | 10.500.000 |
| Betrieb im sechsjährigen Ausbau | 466.143.552 | 497.124.144 | 30.980.592 |
| Je volles Betriebsjahr | 155.381.184 | 165.708.048 | 10.326.864 |
| Gesamt mit fünf vollen Betriebsjahren | 1.769.811.972 | 1.862.926.884 | 93.114.912 |

Die zusätzlichen acht Standortpaare erhöhen die bestehenden Mengen für Hardware, Netze, Personal, Service und Energie. Plattformbetrieb, Absicherung und Bereitschaft sind bereits angesetzt. Es gibt keine zusätzliche Kubernetes-Pauschale und keine Gebühr je Einsatzcontainer. Die 16 Länderverfahren und die Leitstellenanbindungen werden in beiden Varianten jeweils einmal veranschlagt. Bei der Auswahl ändern sich Kosten, CSV und Druckansicht gemeinsam.

### [Gebäudebrand · drei Kameras und Funk](https://alexanderr1991.github.io/November/ausbau/#brandkosten)

Der Grundversuch umfasst Sprache und Text. Mit `kosten({...vorgabe('land'),brand:true})` kommen einmalig 500 Personentage (120 Synchronisation und Kalibrierung, 160 Bildmodell und Belege, 120 Übungsdaten, 100 Integration und Ausfälle), 20.000 € Labortechnik und 40.000 € externe Prüfung hinzu. Bei 800 € pro Tag und 25 % Reserve ergibt das 575.000 €. Pro Jahr zusätzlich eine halbe Stelle und 5.000 € für Energie und Wartung am Prüfstand. Der gesamte Zusatzaufwand von 715.000 € gehört zur Bild-KI. Ein einzelner Prüfstand mit drei simulierten Quellen genügt für diese Kalkulation. Die Zahl der Fahrzeuge verändert diesen Posten nicht.

Damit ergeben sich 14.176.791 € netto, davon 3.570.320 € direkte KI-Kosten. Die vier Server müssen die Bildlast zusätzlich tragen können. Bei einem weiteren Knoten pro Standort kommen 350.000 € inklusive Reserve und jährlich 56.000 € Support plus 15.330 € Energie hinzu. Das ergibt 14.669.451 €. Beide Varianten sind eigene Planannahmen. Echte Kameras, Fahrzeugeinbau, Live-Rekonstruktion, Zertifizierung und weitere Studien sind gesondert zu kalkulieren.

`brandlast({minutes:60,seconds:5,cameras:3,context:1000})` rechnet separat einen Tarifvergleich für Einzelbilder, Text und eine simulierte Tonspur. Die 720 Anfragen enthalten 2.160 Bilder. Bei 1.104 Bildtoken je Bild und 200 Ausgabetoken je Anfrage ergeben sich 3.104.640 Eingabe- und 144.000 Ausgabetoken. Inklusive 1,02 USD Transkription sind das 4,00 oder 10,94 USD je nach Modell. Die [Quellen und Rechenregeln](plan.html) beziehen sich auf den 24.12.2026. Es werden keine Dienste aufgerufen. Die externen Tarife fließen nicht in die lokalen Budgets ein.

Gegenprobe im Bildraster. Die echte Übungsfolge beginnt bei Sekunde null mit einer sichtbaren Hand. Für den zweiten Fall ist die Hand nur im Intervall [1 s, 3 s) sichtbar. Bei fünf Sekunden Takt entgeht sie der Stichprobe vollständig. Ein Treffer im Raster ist noch keine Erkennung. Die Korrektur um 00:12 muss unabhängig vom Takt wirken. Eine spätere Sicht auf den Fensterrahmen darf das Alter der Hand nicht zurücksetzen. Ausstehende Messungen umfassen auch die Zeit bis zur letzten Rücknahme nach einem Netzausfall.

Eine belastbare zweite Schätzung benötigt vom Betreiber dessen reale Spitzenlast, Bestand und Personalmodell. Vom Hersteller werden schriftliche Preise und Testrechte für einzelne Schnittstellen sowie Pflegekosten pro Version benötigt. Von zwei Rechenzentrumsstandorten sind Kapazitäts-, Last- und Wiederanlaufnachweise erforderlich. Im Testnetz messen wir zusätzlich den langsamsten Fall, Verluste und Arbeit je Rolle. Ein schnellerer Mittelwert rechtfertigt keine höhere Fehlerquote.
