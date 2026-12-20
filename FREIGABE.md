# November auf GitHub Pages

Die Website arbeitet statisch. Spiele, der Dialog zwischen Vera und November und die Suche laufen im Browser. Der Build braucht weder einen API-Schlüssel noch eine Datenbank. Die separate Servervariante wird nicht aktiviert. Die Veröffentlichung umfasst den überprüften Quellstand. Spielrunden, Originalentwürfe und die frühere Git-Historie gehören nicht zur Ausgabe.

## Bauen und prüfen

Mit Node.js 24 in einem sauberen Arbeitsverzeichnis ausführen.

```sh
node pruefen.mjs
node seiten.mjs
node ausgabe.mjs
```

Der letzte Befehl erzeugt ausschließlich in einem **neuen** Ordner `ausgabe/November` eine vollständige Kopie nach [Dateiliste](freigabe.json). Bereits vorhandene Ordner werden nicht überschrieben. Die Prüfsummen liegen in `ausgabe/SHA256SUMS`. Die Tests für den Browser stehen in [PRUEFEN.md](PRUEFEN.md). Der Workflow bietet die gebaute Fassung nach grünen Prüfungen als ZIP an.

## Veröffentlichen

Die Website verwendet im bestehenden Repository `November` den Zweig `gh-pages` mit dem Ordner `/ (root)`. In den [Pages-Einstellungen](https://github.com/AlexanderR1991/November/settings/pages) ist dafür **Deploy from a branch** vorgesehen. Nur die geprüften Dateien aus `dist/` gehören auf diesen Zweig. Das Veröffentlichen erfolgt nach menschlicher Freigabe.

Der Link **Quellcode als ZIP** liefert die in `freigabe.json` unter `quellen` aufgeführten Dateien einschließlich Bauanleitung, Tests und Lizenzen. Die ZIP-Datei lässt sich unabhängig vom Repository herunterladen. Sie enthält weder Zweige noch die Git-Historie. Der private Forschungskreis bleibt im ursprünglichen Repository. Der Prüfworkflow vergleicht jeden entpackten Dateiinhalt mit der geprüften Quelle.

## Die Wache getrennt weitergeben

[Die Wache](wache/README.md) enthält vier fiktive Fälle. Der Paketbau kopiert die acht freigegebenen Dateien einschließlich [MIT-Lizenz](wache/LICENSE) und ergänzt eine Prüfliste. Wähle einen neuen Ordner außerhalb des Projekts.

```sh
node paket.mjs ../wache-a
node paket.mjs --check ../wache-a
node --test ../wache-a/kern.test.mjs
```

Alle anderen Bestandteile behalten ihre bisherigen Rechte. Die Schriftdateien stehen unter den beigefügten SIL-Lizenzen. Eine eigene Lizenz für die übrigen Texte und Module ist durch die Veröffentlichung nicht erteilt.
