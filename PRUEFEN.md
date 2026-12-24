# Prüfen und weiterforschen

## Reproduzierbarer Durchlauf

Im Projektverzeichnis mit Node.js 24 ausführen. Die Spieltests nutzen das eingebaute SQLite-Modul.

```sh
node pruefen.mjs
```

Der Befehl startet alle Dateien mit der Endung `.test.mjs`, rechnet die ersten drei Befunde nach, untersucht 27.930 Kombinationen aus Stimme und Auftrag, wertet die Suche in beiden Sprachen aus und baut die eigenständige HTML-Datei. Er prüft deren Skriptsyntax und die lokalen Einbettungen. Die Modellprüfung kann einige Sekunden dauern. Die HTML-Datei ist ein lokales Bauprodukt.

Die Spielprüfung durchläuft alle 64 Wege auf Deutsch und Englisch. Die Serverprüfung nutzt flüchtige SQLite-Tabellen für Summen, ungültige Daten, Doppelsendungen und Widerruf. Die Freigabe über das Kontrollkästchen wird separat im Browser geprüft.

Der gesonderte Oberflächentest setzt eine vorhandene Playwright-Installation für Node und einen Chromium-Browser voraus. Mit `node browser-check.cjs` läuft er in Playwrights Chromium. Alternativ kann die Umgebungsvariable `CHROMIUM` den Pfad zur ausführbaren Datei enthalten. Die Prüfung umfasst beide Sprachen, schmale Displays, Animation und Bewegungspause, Tastatur, Merkliste, Texteingaben, Exporte, alle Regler der zwölf Gegenproben und die Weitergabe eines Briefs. Browser und Testdaten sind flüchtig.

`node titel.mjs` zeichnet das Titelbild neu. Für die Vorschau beim Teilen erzeugt `node titel.mjs --social` zusätzlich eine PNG-Datei mit 1200 × 630 Pixeln in Playwright. Alternativ nutzt `node titel.mjs --social --sharp` das lokal installierte Paket Sharp mit der Systemschrift Inter.

## Die Wache

`node pruefen.mjs` prüft zusätzlich alle neun Kombinationen aus Akte und Zusatzfrage, alle 216 Wege durch die zweisprachigen Einzelfälle, die getrennte Erfassung eines Widerspruchs sowie den [Paketbau](FREIGABE.md). Die Tests zum bisherigen Dilemmaspiel simulieren auch einen abgebrochenen Löschversuch. Nach diesem darf die Runde nur erneut zum Löschen angeboten werden.

`node wache-check.cjs` prüft die eigenständige und die eingebettete Fassung mit denselben Tastatureingaben. Nach dem Paketbau lässt sich auch der entpackte Ordner als Argument übergeben. Voraussetzung wie bei `browser-check.cjs`. Bei fünf Breiten von 320 bis 1366 Pixeln werden das Wechseln von Sprachen und Belegen, Fokus, privater Textdownload, Rückkehr aus dem Archiv und Neubeginn kontrolliert. Beide Offline-Fassungen dürfen keine HTTP-Anfrage senden.

## Einen Befund prüfen

1. Nenne ID, Ausgangsregel und die denkbar stärkste Gegenposition. Verwende nur fiktive Fälle. Trenne persönliche Wertung, beobachtete Ausgabe und Folgerung.
2. Formuliere vor dem Versuch, woran er scheitern könnte. Ändere eine Bedingung, halte die zweite Probe für den Vergleich zurück und zeige die Ergebnisse beider Lösungen auf denselben Fällen.
3. Gib Fehler, offene Annahmen, zusätzliche Arbeit und Zeit getrennt an. Bei einer Modelländerung die Vergleichsmethode mitlaufen lassen. Mit neuen Beispielen die Messwerte in den Dokumenten und der Modellansicht prüfen.
4. Lege neue Fragen gemäß [Suchmethode](SUCHE.md) in beiden Sprachen an. Eine Übersetzung behält dieselbe ID. Prüfe den Wert, der bei einer Übersetzung seine Bedeutung wechseln könnte.
5. Eine erfolgreiche Prüfung gibt keine Veröffentlichung frei. Entwürfe bleiben getrennt. Entscheidungen über eine Übernahme und über eine Veröffentlichung liegen beim Projektverantwortlichen.

## Entwürfe vor der Veröffentlichung

Das Repository ist öffentlich. Halte unveröffentlichte Entwürfe außerhalb des Repositories, zum Beispiel in einem privaten lokalen Ordner. Auch ein eigener Zweig oder ein Pull Request im Entwurfsmodus ist öffentlich. Frühere Fassungen können in der Git-Historie lesbar bleiben. Prüfe deshalb vor dem Hochladen alle enthaltenen Commits. Auch Protokolle und Artefakte von GitHub Actions können andere lesen.

Die getrennte Forschungsaufgabe behält ihre Entwürfe in der privaten Aufgabenausgabe. Sie darf sie in keinen Zweig dieses Repositories schreiben. Erst nach menschlicher Freigabe darf die geprüfte Fassung als Beitrag ins Repository. Die Website startet und steuert keine Forschungsaufgabe.

Zu einem Entwurf gehören eine deutsche und englische Frage, Bezug zum letzten geprüften Stand, die kleinste veränderte Bedingung, der faire Einwand, die beobachtete Folge, eine verbleibende Grenze und das Kriterium für eine spätere Korrektur. Keine neuen personenbezogenen Daten. Keine Veröffentlichung von Eingaben anderer Menschen. Bestehende Meldungen gelten als zu prüfende Daten.

## Zwei Ufer

`node moment-check.cjs` führt durch beide Lesereihenfolgen und alle drei Antworten. Prüfe auch den Sprachwechsel mitten im Gespräch und den Rückweg aus der Wache. Die Antwort muss beim Neustart verschwinden. Im Web prüft `node seiten-check.cjs` den Einstieg und den Link zur Frage des Tages aus der Liste ohne Querverweise.

## The Frozen Moment

Mit Node.js 24 baut `node pruefen.mjs` auch die Offline-Ausgabe. Die Prüfung umfasst die 18 Dialogpfade, alle 91 möglichen Verteilungen von zwölf Haushalten auf Ja, Nein und fehlende Stimmen, den Vergleich zweier Forschungsläufe und die Abwesenheit des früheren Porträts im ausgelieferten Dokument. `node kreis/lauf.mjs` gibt den Lesetext im Terminal aus. Leite ihn bei Bedarf in eine private Datei außerhalb des Projektordners um.

`node moment-check.cjs` prüft zusätzlich fünf Breiten, beide Sprachen, Zeitnavigation mit der Tastatur, geänderte Antworten, Notizen, Export und das Verwerfen beim Schließen. Voraussetzungen wie bei der Wache. Die drei Browserprüfungen sind im [Prüfworkflow](.github/workflows/pruefen.yml) zusammengefasst. Ein vollständiger Lauf setzt einen Chrome-Browser voraus.

## GitHub Pages

Nach `node seiten.mjs` startet `node seiten-check.cjs` einen temporären Server auf der lokalen Loopback-Adresse. Chrome prüft den Unterpfad, Rückwege, beide Sprachen, das Filmende, Tonumschaltung, die 17 Forschungsbefunde, 25 Querverweise und den Widerruf in der Übung. Alle Netzwerkzugriffe des Tests müssen GET-Anfragen unter dem Testpfad sein. Der Test läuft bei vier Breiten mit reduzierter Bewegung.

Der Forschungslauf zeigt unter `Mathematik.ohnePaar` jede betroffene ID. Eine fehlende Wortübereinstimmung ist keine inhaltliche Widerlegung. N003, N090, N128 und N234 benennen in beiden Sprachen Erlaubnis, N369, N389 und N403 eine Pflicht. Die Zahlen in der Gegenprobe N389 beziehen sich auf die frühere Fassung. Der erneute Modellvergleich ergibt unverändert 68 bzw. 97 passende erste Treffer.

## Rettungsübung

Baue mit `node seiten.mjs` die statische Ausgabe. Die Datei `dist/einsatz/index.html` enthält die Illustration, Schriften, Regeln und Texte der Übung. Die Vorlage im Quellpaket wird erst durch den Bau ausführbar. Das Modell trennt Entwurf, Übergabe, Empfang und ungeklärten Empfang.

`node --test einsatz.test.mjs` prüft die Freigabebedingungen in allen sieben Schritten, den Ausfall vor und nach einer Übergabe sowie die rein lokale Ausführung. `node seiten-check.cjs` verwendet zusätzlich `einsatz/browser.cjs` für die Bedienung auf Deutsch und Englisch. Das Abspielen hält bei der freiwilligen Meldung. Im Modell ist eine verlorene Bestätigung kein Nachweis einer gescheiterten Zustellung. Der Rücksprung vor die Übergabe spielt eine andere Variante der Übung durch.

## Zivile Lagekarte und Visionspapier

**Stadtbrücke, beide Sprachen.** Öffne direkt `#lage`. Die Brücke muss erkennbar sein. Wähle die Sichtprobe und vergleiche Westufer und Drohne. Die Menge sichtbarer Modellpunkte muss wechseln. Drehst du anschließend nur die Karte, muss sie gleich bleiben. Die Gegenprobe ist eine Wand mit einer Lücke. Im synthetischen Punktmodell können dahinterliegende Punkte durchscheinen. Der Test belegt weder Sicht unter Rauch noch eine Ortung.

Mit dem Lineal zwei Punkte wählen und zwischen Plan und 3D wechseln. Abstand und Höhendifferenz bleiben gleich. Bei „Alarmierung“ einen Hinweis annehmen. „Vor Ort“ muss die frühere Fassung erkennbar bleiben. Bei „Korrektur“ führt auch die verspätete Kopie A4 auf den ursprünglichen Anruf zurück. Ihre Ankunft macht ihn nicht erneut gültig. Prüfe Zurückspulen und Tastatur auch bei 320 Pixel Breite und reduzierter Bewegung.

`node --test lage.test.mjs` prüft die Trennung nach Einsatz-ID, die Zuordnung von Kopien, die Auswirkungen verspäteter Meldungen und die Bindung einer Freigabe an Fassung und Empfänger. Die vier Szenarien enthalten jeweils sechs verschiedene Ursprünge vor der Nachbesprechung. Im lokalen Stapeltest treffen absichtlich 976 zusätzliche Kopien ein. Eine schnelle Verarbeitung dieser vorstrukturierten Daten erlaubt keine Aussage über die Verzögerung im Testnetz.

`node seiten-check.cjs` prüft über `lage/browser.cjs` alle vier Kartenfälle und sechs Perspektivwechsel auf Deutsch und Englisch, schmale Displays, Tastaturbedienung, reduzierte Bewegung, Rückwege, den lokalen Protokollexport, den Weg von der Nachbesprechung zur Rettungsrobotik und die Drucklänge von zwölf Seiten je Sprachfassung. Beim Wechsel der Übung bleibt der jeweilige Stand im geöffneten Tab. Der Sprung zu einem früheren Zeitpunkt verwirft spätere Entscheidungen dieser Übung. Nach dem Neuladen beginnt die Simulation von vorn.

Prüfe die Brandfolge in Original und KI-Sicht. Vom Hof aus ist das linke Fenster dunkel, das mittlere offen und rechts sind Flammen. Die Lupe muss beide Hände zeigen und das Feuer frei lassen. Bei 00:03 zieht Rauch vom rechten Fenster vor die mittlere Öffnung. Die Hände sind verschwunden. Bei 00:05 blickt der LF-Mast von rechts auf den Rahmen. P bleibt an derselben Ecke unten links. Schalte zwischen Original, KI-Sicht und Pixelraster um. Der Bildwechsel darf keine neue Sichtungsmeldung auslösen. Die Browserprobe vergleicht helle warme Pixel in allen drei Außenansichten als Schutz gegen vertauschte Bilder. Sie erkennt keinen Brand. Wechsle im 3D-Modell zur Fassade und vergleiche die Fenster. Im Flur liegt die Hofseite rechts, das Feuer weiter vorn. Bei 00:12 ist das Flurfoto als Standbild von 00:08 zu erkennen.

Zur Brandvision auf der Startseite gehört eine Gegenprobe. Wechsle bei 00:08 zwischen Original und KI-Sicht. Nur die KI-Sicht zeigt im Bild die Meldung „Fenster B? · Sichtung vor 8 s“. Die blauen Zimmerlinien und der goldene Fensterrahmen liegen zwischen Trupp und Tür. Es gibt keine Personenfigur. Schalte „PSA · Raumhinweis“ mit der Leertaste aus, wechsle zur Drohne und zurück. Raum und Text müssen ausgeblendet bleiben. Schalte sie in der Großansicht wieder ein. Öffne „Wie sitzt der Raum im Visier?“. Bei 25° liegen die Fluchtpunkte gerundet bei 258 und 1615 Pixeln. Wähle „Flucht am Visierbild prüfen“. Die geschätzten Fluchtpunkte liegen im Foto bei (158, 345) und (1590, 450). Schalte zurück zur Skizze. Simuliere einen Ortungsausfall. Der Flur muss sichtbar bleiben und das Planmodell verschwinden. Der Schalter meldet „Aus“ und ist gesperrt. Ist die Ortung wieder verfügbar, gilt die vorherige Wahl. Im 3D-Modell darf die Ausfallprobe die Kameraauswahl nicht verändern. Drehe die Einsatzkraft, das Löschfahrzeug und die Drohne einzeln in der Nahansicht. Kehre mit Pos1 zum Hof zurück. Prüfe alle drei Kamerapaare. Die Tiefe bleibt 12,0 m, die Höhe 7,1 m. Bei einem Blick verschwindet die Tiefe. Sind alle Kameras aus, bleibt nur das dunkle Bestandsmodell. Drehe zur Rückseite und prüfe, ob die Vorderseite verdeckt bleibt. Wähle im 3D-Modell zwei Dachpunkte und drehe die Ansicht. Die gemessene Strecke muss unverändert bleiben. Prüfe bei 00:00 die beiden Hände im Bild der Helmkamera, die Messpunkte und die Reaktion auf die Schwelle im Pixelraster. Die erste Aufnahme bleibt stumm. Spiele dann die Korrektur ein. Die Wand bleibt gleich, die Markierung muss verschwinden und die alte Sprachausgabe abbrechen. Die Meldung vom Hof bleibt erhalten, die Zustellung an den zweiten Trupp bleibt offen. Der Browser prüft beide Sprachen, die fünf Szenen, Tastatursteuerung und lokale Teststimmen. Öffne das 3D-Modell bei 00:08. Pos1 am Regler setzt den Drohnenabstand auf null. Helm und LF-Mast liefern weiter eine Tiefe. Schalte den Mast aus. Jetzt bleibt die Tiefe offen. Ein Schritt nach rechts ergibt bei einem Pixel weniger Versatz rund 50 cm Tiefenabweichung. Die Szenenzeiten sind Teil der Erzählung. Nur der Zeitwert neben den Kanten misst die lokale Arbeit an den Grauwerten und Gradienten. Der Test misst weder Funklaufzeiten noch die Genauigkeit einer Ortung.

Die [Sprachausgabe](lage/stimme.js) startet nur auf Wunsch. Der Browser spielt in jeder Sprache alle neun [Hörproben](lage/funk/README.md) an, vergleicht den sichtbaren Wortlaut und die ausgewählte Aufnahme und springt ans Ende, um die Rückkehr zur Ruhetaste zu prüfen. Spiele bei 00:08 den Ton ab und wähle während der Ansage „Korrektur einspielen“. Die alte Aufnahme muss sofort abbrechen. Auch Escape beendet die Wiedergabe. Die Oberfläche bleibt ohne Ton lesbar.

Eine wählbare Gerätestimme muss als lokal gemeldet sein und zur Seitensprache passen. Die Wahl gilt bis zum Neuladen. Der Test prüft mit simulierten Stimmen Satzfolge, Pausen, Stimmwahl und Abbruch. Höre die neun Aufnahmen pro Sprache an. November spricht auch die Meldungen der Einsatzleitung selbst. Bleiben die Quelle, „acht Sekunden“ und die Rücknahme der Zuordnung beim ersten Hören verständlich?

## Architektur und Kosten

`node pruefen.mjs` prüft auch den lokalen [Prüfstand](ausbau/pruefstand.mjs), die [Modellprobe](ausbau/MODELLPROBE.md) und die drei Rechenvarianten mit KI-Cluster. Der Browserlauf prüft zusätzlich Rollenwechsel nach Netzverlust, CSV, ungültige Mengen, Schichtdienst, deutsch-englische Rückwege und die Werte im Paper. Die Funktionsprobe liefert keine Leistungswerte eines Sprachmodells.

`node seiten.mjs` rendert beide Visionspapiere und die Entscheidungsvorlage bei jedem Bau mit Chrome oder Chromium in `dist/`. Bei Bedarf `CHROMIUM` auf die ausführbare Datei setzen. `node vision/pdf.cjs` wiederholt nur den Druck nach dem HTML-Bau. Seitenzahlen, Sprache und Dateityp werden geprüft. Linkziele und Druckbild vor einer Freigabe prüfen.

## Medizinische Forschung · MED-01

Mit `node --test medizin.test.mjs` alle 6, 24, 2 und 120 möglichen Reihenfolgen innerhalb der vier fiktiven Fälle prüfen. Beide Regeln sehen dieselben Dokumente. Nur die Ersetzung je Quelle ändert sich. Ein unbekannter Beginn bleibt für die Auswertung auch dann unbekannt, wenn die Korrektur auf dem Weg verloren geht. Genau dort versagen beide Regeln. Ein richtiger Endstatus schließt weder vorübergehende Fehler noch eine unvollständige Darstellung aus. Keine Schätzung eines klinischen Nutzens.

Nach dem Bau mit `node seiten.mjs` prüft `node seiten-check.cjs` den Einstieg von der Startseite, alle vier Fälle, Sprachwechsel, Tastatur, schmale Displays und den Rückweg bei reduzierter Bewegung.

## We are Math · We are Human · We are Rescue

Schalte die drei Ansichten der Startseite per Klick und Pfeiltasten durch. Die Mathematik bleibt beim ersten Aufruf ausgewählt. Die Fotomotive sind KI-generiert. „Human“ führt zur Übergabe, „Rescue“ öffnet die Bergrettung ohne Ton. Nach der Rückkehr zur Mathematik müssen die Pausentaste und die Helmkamera wieder erreichbar sein.

Im schmalen PDF-Streifen sind die lokale Soforthilfe, der Doomsday Leitfaden und die bundesweite Soforthilfe getrennt verlinkt. Prüfe im Online-Leitfaden die Sprünge zum Pegel und zur gesperrten Verbindung. Die alte Adresse des Handbuchs muss dieselben PDF-Daten wie die neue liefern.

## Militärbereich

Mit `node --test schicht.test.mjs mandat.test.mjs` die 27 Wege je Sprache und alle 91 Verteilungen prüfen. Beim Schichtwechsel die erste Angabe übernehmen, die Stadt fragen und den Stand ohne Namen weitergeben. Die Reservierung ist belegt, die Ankunft offen. Im TXT bleiben alle drei Entscheidungen als Spielverlauf erkennbar. Zurückgehen und Mira fragen, dann den Unterschied im selben Bericht prüfen. Das Protokoll wird nur auf Wunsch lokal gespeichert.

Beim Mandat zählt jeder Haushalt einmal. Sechs Ja und ein Nein unter zwölf Eingeladenen ergeben sechs bis elf mögliche Ja. Noch ein Ja sichert die absolute Mehrheit, ein Nein lässt sie offen. Auch wenn alle zwölf zustimmen, könnte eine Person in einem Haushalt übergangen worden sein. Das Modell prüft die Stimmenzahl und kann keine Befugnis erteilen. Zeitgewinn oder Nutzen im Einsatz werden nicht behauptet.

`node seiten-check.cjs` prüft zusätzlich die Gestaltung, die Tastatur, die Direktaufrufe und Rückwege sowie den einseitigen offenen Brief in beiden Sprachen. Bei 200 ms zwischen MOTTE, GEZEIT und HALO wechseln. Die Zeit bleibt gleich, die gezeigte Aussage wechselt. Die drei Modelle dienen nur der Illustration. Das KI-Bild in [der Kopfzeile](lage/wachposten.jpg) stellt eine fiktive Soldatin dar.

Das [MIT-Paket](https://alexanderr1991.github.io/November/November-Wache-MIT.zip) in einen frischen Ordner entpacken. Es enthält genau die acht Quelldateien unter `November/wache/`. Dort `node --test kern.test.mjs` ausführen und die Lizenz mit [wache/LICENSE](wache/LICENSE) vergleichen.

Das [zweite MIT-Paket](lage/MIT.md) separat entpacken. Es enthält die 16 angegebenen Quelldateien und die Offline-Ausgabe. Im entpackten Ordner `November` mit `node --test schicht.test.mjs mandat.test.mjs` ohne andere Projektdateien prüfen. Mit `node lage/mit.mjs Nachbau.html` die Startdatei neu bauen und byteweise mit `November-Module.html` vergleichen. Beide Sprachen und den lokalen Export ohne Netzwerk testen.
