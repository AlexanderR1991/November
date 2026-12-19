# 800 Millisekunden

Drei frei erfundene Waffensysteme sind die Bühne für drei Gedankenexperimente. Die Szenen besitzen kein Lagebild, keine Schnittstellen zu realen Systemen und keine Entscheidungsfunktion. Alle Meldungen und Zeiten sind geschrieben. Die Zeitlupe macht den Gedankengang lesbar. Sie misst keine Fähigkeit einer KI.

| Szene | Was November prüft | Worin sie selbst irren könnte |
| --- | --- | --- |
| MOTTE · Luftabwehr | Drei Meldungen beruhen auf derselben Aufnahme. Wie viele unabhängige Belege liegen vor? | Auch eine einzige Quelle kann recht haben. |
| GEZEIT · Bewaffnetes Wachschiff | Das Schweigen eines Bootes wird als Weigerung ausgelegt. | Auch eine Notlage bleibt zunächst eine Vermutung. |
| HALO · Orbitale Abwehrplattform | Ein einstimmiger Rat spricht über Menschen, die nicht mitentschieden haben. | Politische Vertretung kann legitim sein. Persönliche Zustimmung ist eine eigene Frage. |

Jede Szene umfasst vier Abschnitte von je 200 fiktiven Millisekunden. Mit dem Regler lässt sich der Zeitpunkt wählen. Die drei Geschwindigkeiten entsprechen 16, 4 und 0,8 Sekunden pro Szene. Die interaktive Fassung bietet beide Sprachen, einen Text zum Nachlesen und eine Gegenfrage zu jeder Aussage. Bei reduzierter Bewegung beginnt die Szene pausiert.

## Film mit Musik

Die getrennte deutsche Filmfassung mit Vorspann und Schluss dauert 58 Sekunden. Sie verwendet dieselben Figuren und Texte. Die Musik entsteht aus synthetischen Klängen. Ein lokaler Export ist optional und benötigt Playwright, Chromium, FFmpeg sowie Python mit NumPy und SciPy. Für den normalen Betrieb der interaktiven Ausgabe sind diese Pakete entbehrlich.

```sh
node generate.mjs
node film-render.cjs bild.mp4
python klang.py ton.wav
ffmpeg -n -i bild.mp4 -i ton.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart November-800ms.mp4
```

Der Browserpfad lässt sich über CHROMIUM setzen. Die bereitgestellte Filmfassung entstand vor der letzten kleinen Anpassung der Spannweite im interaktiven Bildausschnitt. In der Website-Fassung liegt das Video neben der Startdatei. Die einzelne Offline-HTML enthält die interaktiven Szenen ohne separaten Videoplayer.
