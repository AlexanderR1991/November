# November auf GitHub Pages

Der [Ausbauplan mit Kostenrechner](https://alexanderr1991.github.io/November/ausbau/) enthält keine Verbindung zu einem KI-Dienst. Die Druckfassungen in beiden Sprachen und die Entscheidungsvorlage für Sachsen werden aus den aktuellen HTML-Seiten erzeugt.

Auf der [Website](https://alexanderr1991.github.io/November/) läuft die zivile Lagekarte im Browser. Das [Visionspapier](https://alexanderr1991.github.io/November/vision/), der [militärische Bereich](https://alexanderr1991.github.io/November/militaer/) und das [Ethiklabor](https://alexanderr1991.github.io/November/labor.html) haben eigene Adressen. Der Build braucht weder einen API-Schlüssel noch eine Datenbank. Die separate Servervariante bleibt ausgeschaltet.

Das [Repository](https://github.com/AlexanderR1991/November) ist öffentlich. Jeder kann seine Zweige und deren Git-Historie einsehen. Die Dateiauswahl für die Website und das Quellpaket schränkt diesen Zugriff nicht ein. Private Entwürfe und Spielprotokolle gehören weder in Commits noch in Protokolle oder Artefakte von GitHub Actions.

## Bauen und prüfen

Mit Node.js 24 und Chrome oder Chromium (Pfad über `CHROMIUM`) in einem sauberen Arbeitsverzeichnis ausführen.

```sh
node pruefen.mjs
node seiten.mjs
node ausgabe.mjs
```

Der letzte Befehl erzeugt in einem **neuen** Ordner `ausgabe/November` eine Kopie der Quellen und der gebauten Seiten nach [Dateiliste](freigabe.json). Bereits vorhandene Ordner werden nicht überschrieben. Die Prüfsummen liegen in `ausgabe/SHA256SUMS`. Nach bestandenen [Browserprüfungen](PRUEFEN.md) stellt der Prüfworkflow den Ordner `ausgabe/` als Artefakt bereit.

## Veröffentlichen

GitHub Pages liefert die Website aus dem Stammverzeichnis des Zweigs `gh-pages` aus. Nach menschlicher Freigabe übernimm ausschließlich den geprüften Inhalt von `dist/` samt `.nojekyll` in diesen Zweig. Prüfe nach dem Deployment die Startseite, die Unterseiten und den Quellcode-Download unter `/November/`.

Der Link **[Quellcode als ZIP](https://alexanderr1991.github.io/November/November-Quellcode.zip)** liefert die in `freigabe.json` unter `quellen` aufgeführten Dateien einschließlich Bauanleitung, Tests und Lizenzen. Das Quellpaket enthält weder Zweige noch die Git-Historie. Der Prüfworkflow vergleicht jeden entpackten Dateiinhalt mit der geprüften Quelle.

## Die Wache getrennt weitergeben

[Die Wache](wache/README.md) enthält vier fiktive Fälle. Der Paketbau kopiert die acht freigegebenen Dateien einschließlich [MIT-Lizenz](wache/LICENSE) und ergänzt eine Prüfliste. Wähle einen neuen Ordner außerhalb des Projekts.

```sh
node paket.mjs ../wache-a
node paket.mjs --check ../wache-a
node --test ../wache-a/kern.test.mjs
```

## Militärmodule unter MIT

Das [Paket der Militärmodule](https://alexanderr1991.github.io/November/November-Militaer-MIT.zip) enthält nur die in [lage/MIT.md](lage/MIT.md) benannten Quellen und die daraus erzeugte Offline-Ausgabe. [Lizenz](lage/MIT-LICENSE) und Dateiliste sind Bestandteil der Ausgabe. [Die Wache](https://alexanderr1991.github.io/November/November-Wache-MIT.zip) bleibt ein eigener Download.

Alle anderen Bestandteile behalten ihre bisherigen Rechte. Die Schriftdateien stehen unter den beigefügten SIL-Lizenzen. Eine eigene Lizenz für die übrigen Texte und Module ist durch die Veröffentlichung nicht erteilt.
