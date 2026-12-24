# Open Source Militär · Open Source Defence

## Deutsch

Im [MIT-Paket](https://alexanderr1991.github.io/November/November-Militaer-MIT.zip) kannst du die Datei `November/November-Module.html` direkt im Browser öffnen. Schichtwechsel und Mandat laufen ohne Server auf Deutsch und Englisch. Eingaben bleiben bis zum Neuladen in der geöffneten Seite. Der optionale Textdownload enthält die gespielten Entscheidungen.

Die [MIT-Lizenz](MIT-LICENSE) gilt für folgende Dateien, bezogen auf den Projektordner bzw. den entpackten Ordner `November`.

- `lage/militaer.html`, `lage/militaer.css`, `lage/militaer.js` bilden die Seitenvorlage.
- `lage/schicht.html`, `lage/schicht.css`, `lage/schicht.js` bilden das Planspiel.
- `lage/mandat.html`, `lage/mandat.css`, `lage/mandat.js` bilden das Stimmenmodell.
- `schicht.test.mjs`, `mandat.test.mjs`, `lage/militaer-check.cjs` und `lage/akten-check.cjs` prüfen diese Teile.
- `lage/MIT.md`, `lage/mit.mjs` und die daraus mit den beiden Modulen erzeugte Datei `November-Module.html` gehören zur eigenständigen Ausgabe.

Die Vorlage enthält Platzhalter für die vollständige Website. Das Titelbild, Schriften, bestehende 3D-Modelle, weitere Inhalte des Ethiklabors und die zivile Website sind von dieser Freigabe ausgenommen. Für das Spiel „Die Wache“ gilt seine eigene MIT-Lizenz. Das vollständige Webdokument kombiniert Bestandteile mit unterschiedlichen Rechten.

Im Ordner `November` kannst du mit Node.js 24 beide Modelle testen und eine neue HTML-Datei erzeugen. Wähle einen noch freien Dateinamen.

```sh
node --test schicht.test.mjs mandat.test.mjs
node lage/mit.mjs Ausgabe.html
```

Die beiden Browserprüfungen benötigen zusätzlich die vollständige Projektwebsite, Playwright und Chromium. Die Rechenbeispiele verwenden fiktive Daten. Die Zahl der möglichen Mehrheiten ist kein Maß für die Legitimität eines Auftrags.

## English

Open `November/November-Module.html` from the extracted [MIT package](https://alexanderr1991.github.io/November/November-Militaer-MIT.zip) in your browser. Changing the guard and Mandate work offline in German and English. Reloading clears your answers. An optional text export contains your choices.

The [MIT licence](MIT-LICENSE) applies to the exact files listed above. These include the page template, the two modules, their tests, this guide and the offline builder and its output. Run the two commands above from the extracted November directory with Node.js 24 to test and rebuild the modules. Use a fresh output filename.

The full website template contains placeholders. The soldier image, fonts, pre-existing 3D models, other lab content and the civilian site are outside this licence. The Watch retains its separate MIT licence. The complete website combines materials with different terms. Both browser checks require the full project, Playwright and Chromium. The examples are fictional. A majority count cannot confer authority to act.
