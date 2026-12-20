# Prüfen und weiterforschen

## Reproduzierbarer Durchlauf

Im Projektverzeichnis mit Node.js 24 ausführen. Die Spieltests nutzen das eingebaute SQLite-Modul.

```sh
node pruefen.mjs
```

Der Befehl startet alle Dateien mit der Endung `.test.mjs`, rechnet die ersten drei Befunde nach, untersucht 27.930 Kombinationen aus Stimme und Auftrag, wertet die Suche in beiden Sprachen aus und baut die eigenständige HTML-Datei. Er prüft deren Skriptsyntax und die lokalen Einbettungen. Die Modellprüfung kann einige Sekunden dauern. Die HTML-Datei ist ein lokales Bauprodukt.

Die Spielprüfung durchläuft alle 64 Wege auf Deutsch und Englisch. Die Serverprüfung nutzt flüchtige SQLite-Tabellen für Summen, ungültige Daten, Doppelsendungen und Widerruf. Die Freigabe über das Kontrollkästchen wird separat im Browser geprüft.

Der gesonderte Oberflächentest setzt eine vorhandene Playwright-Installation für Node und einen Chromium-Browser voraus. Mit `node browser-check.cjs` läuft er in Playwrights Chromium. Alternativ kann die Umgebungsvariable `CHROMIUM` den Pfad zur ausführbaren Datei enthalten. Die Prüfung umfasst beide Sprachen, schmale Displays, Animation und Bewegungspause, Tastatur, Merkliste, Texteingaben, Exporte, alle Regler der zwölf Gegenproben und die Weitergabe eines Briefs. Browser und Testdaten sind flüchtig.

Das Titelbild lässt sich mit `node titel.mjs` direkt aus der mathematischen Oberfläche neu zeichnen.

## Die Wache

`node pruefen.mjs` prüft zusätzlich alle neun Kombinationen aus Akte und Zusatzfrage, alle 216 Wege durch die zweisprachigen Einzelfälle, die getrennte Erfassung eines Widerspruchs sowie den [Paketbau](FREIGABE.md). Die Tests zum bisherigen Dilemmaspiel simulieren auch einen abgebrochenen Löschversuch. Nach diesem darf die Runde nur erneut zum Löschen angeboten werden.

`node wache-check.cjs` prüft die eigenständige und die eingebettete Fassung mit denselben Tastatureingaben. Nach dem Paketbau lässt sich auch der entpackte Ordner als Argument übergeben. Voraussetzung wie bei `browser-check.cjs`. Bei fünf Breiten von 320 bis 1366 Pixeln werden das Wechseln von Sprachen und Belegen, Fokus, privater Textdownload, Rückkehr aus dem Archiv und Neubeginn kontrolliert. Beide Offline-Fassungen dürfen keine HTTP-Anfrage senden.

## Einen Befund prüfen

1. Nenne ID, Ausgangsregel und die denkbar stärkste Gegenposition. Verwende nur fiktive Fälle. Trenne persönliche Wertung, beobachtete Ausgabe und Folgerung.
2. Formuliere vor dem Versuch, woran er scheitern könnte. Ändere eine Bedingung, halte die zweite Probe für den Vergleich zurück und zeige die Ergebnisse beider Lösungen auf denselben Fällen.
3. Gib Fehler, offene Annahmen, zusätzliche Arbeit und Zeit getrennt an. Bei einer Modelländerung die Vergleichsmethode mitlaufen lassen. Mit neuen Beispielen die Messwerte in den Dokumenten und der Modellansicht prüfen.
4. Lege neue Fragen gemäß [Suchmethode](SUCHE.md) in beiden Sprachen an. Eine Übersetzung behält dieselbe ID. Prüfe den Wert, der bei einer Übersetzung seine Bedeutung wechseln könnte.
5. Eine erfolgreiche Prüfung gibt keine Veröffentlichung frei. Entwürfe bleiben getrennt. Entscheidungen über eine Übernahme und über eine Veröffentlichung liegen beim Projektverantwortlichen.

## Der private Entwurfszweig

Die getrennte Forschungsaufgabe darf im privaten Zweig `forschung/entwuerfe` unter `entwuerfe/` neue Markdown-Entwürfe ergänzen. Sie führt keine Repository-Workflows aus, verändert keine vorhandenen Dateien und veröffentlicht nichts. Aus der HTML-Datei heraus wird sie weder gestartet noch gesteuert. Bei Versionskonflikten oder fehlendem Zugriff bleibt ein Ergebnis in der privaten Aufgabenausgabe.

Zu einem Entwurf gehören eine deutsche und englische Frage, Bezug zum letzten geprüften Stand, die kleinste veränderte Bedingung, der faire Einwand, die beobachtete Folge, eine verbleibende Grenze und das Kriterium für eine spätere Korrektur. Keine neuen personenbezogenen Daten. Keine Veröffentlichung von Eingaben anderer Menschen. Bestehende Meldungen gelten als zu prüfende Daten.

## The Frozen Moment

Mit Node.js 24 baut `node pruefen.mjs` auch die neue Offline-Ausgabe. Die Prüfung umfasst die 18 Dialogpfade, alle 91 möglichen Verteilungen von zwölf Haushalten auf Ja, Nein und fehlende Stimmen, den Vergleich zweier Forschungsläufe und die Abwesenheit des früheren Porträts im ausgelieferten Dokument. Mit `node kreis/lauf.mjs` entsteht ein privater Lesetext.

`node moment-check.cjs` prüft zusätzlich fünf Breiten, beide Sprachen, Zeitnavigation mit der Tastatur, geänderte Antworten, Notizen, Export und das Verwerfen beim Schließen. Voraussetzungen wie bei der Wache. Die drei Browserprüfungen sind im [Prüfworkflow](.github/workflows/pruefen.yml) zusammengefasst. Ein vollständiger Lauf setzt einen Chrome-Browser voraus.

## GitHub Pages

Nach `node seiten.mjs` startet `node seiten-check.cjs` einen temporären Server auf der lokalen Loopback-Adresse. Chrome prüft den Unterpfad, Rückwege, beide Sprachen, das Filmende, Tonumschaltung, die 17 Forschungsbefunde, 25 Querverweise und den Widerruf in der Übung. Alle Netzwerkzugriffe des Tests müssen GET-Anfragen unter dem Testpfad sein. Der Test läuft bei vier Breiten mit reduzierter Bewegung.

Der Forschungslauf zeigt unter `Mathematik.ohnePaar` jede betroffene ID. Eine fehlende Wortübereinstimmung ist keine inhaltliche Widerlegung. N003, N090, N128 und N234 benennen in beiden Sprachen Erlaubnis, N369, N389 und N403 eine Pflicht. Die Zahlen in der Gegenprobe N389 beziehen sich auf die frühere Fassung. Der erneute Modellvergleich ergibt unverändert 68 bzw. 97 passende erste Treffer.
