# November auf GitHub Pages

Die Website arbeitet statisch. Spiele, der Dialog zwischen Vera und November und die Suche laufen im Browser. Der Build braucht weder einen API-Schlüssel noch eine Datenbank. Die separate Servervariante wird nicht aktiviert. Die Veröffentlichung umfasst den überprüften Quellstand. Spielrunden, Originalentwürfe und die frühere Git-Historie gehören nicht zur Ausgabe.

## Bauen und prüfen

Mit Node.js 24 in einem sauberen Arbeitsverzeichnis ausführen.

```sh
node pruefen.mjs
node seiten.mjs
node ausgabe.mjs
```

Der letzte Befehl erzeugt ausschließlich in einem **neuen** Ordner `ausgabe/November-Public` eine vollständige Kopie nach [Dateiliste](freigabe.json). Bereits vorhandene Ordner werden nicht überschrieben. Die Prüfsummen liegen in `ausgabe/SHA256SUMS`. Die Tests für den Browser stehen in [PRUEFEN.md](PRUEFEN.md). Der Workflow bietet die gebaute Fassung nach grünen Prüfungen als ZIP an.

## Veröffentlichen

Der Ordner `November-Public` enthält den Quelltext und die fertige `index.html`. Er kann in ein getrenntes Repository mit neuer Historie übernommen werden. In GitHub unter **Settings → Pages** die Quelle **Deploy from a branch**, **main** und **/ (root)** auswählen. Der Zweig aktualisiert die Website mit jeder Übernahme. Prüfe deshalb Änderungen vor dem Merge. Nach einem neuen Bau die zuvor geprüften Dateien aus `dist/` vollständig aktualisieren.

Für eine reine Webkopie ohne den Quellbaum genügt der Inhalt von `dist/`. Der Prüfworkflow hat Leserechte. Der private Forschungskreis bleibt ausschließlich im Ursprungsprojekt aktiv. Veröffentlichungen enthalten keine Ergebnisse zukünftiger Forschungsaufträge.

## Die Wache getrennt weitergeben

[Die Wache](wache/README.md) enthält vier fiktive Fälle. Der Paketbau kopiert die acht freigegebenen Dateien einschließlich [MIT-Lizenz](wache/LICENSE) und ergänzt eine Prüfliste. Wähle einen neuen Ordner außerhalb des Projekts.

```sh
node paket.mjs ../wache-a
node paket.mjs --check ../wache-a
node --test ../wache-a/kern.test.mjs
```

Alle anderen Bestandteile behalten ihre bisherigen Rechte. Die Schriftdateien stehen unter den beigefügten SIL-Lizenzen. Eine eigene Lizenz für die übrigen Texte und Module ist durch die Veröffentlichung nicht erteilt.
