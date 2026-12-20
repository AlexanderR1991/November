# 800 Millisekunden

Drei frei erfundene Waffensysteme sind die Bühne für drei Gedankenexperimente. Die Szenen besitzen kein Lagebild, keine Schnittstellen zu realen Systemen und keine Entscheidungsfunktion. Alle Meldungen und Zeiten sind geschrieben. Die Zeitlupe macht den Gedankengang lesbar. Sie misst keine Fähigkeit einer KI.

| Szene | Was November prüft | Worin sie selbst irren könnte |
| --- | --- | --- |
| MOTTE · Luftabwehr | Drei Meldungen beruhen auf derselben Aufnahme. Wie viele unabhängige Belege liegen vor? | Auch eine einzige Quelle kann recht haben. |
| GEZEIT · Bewaffnetes Wachschiff | Das Schweigen eines Bootes wird als Weigerung ausgelegt. | Auch eine Notlage bleibt zunächst eine Vermutung. |
| HALO · Orbitale Abwehrplattform | Ein einstimmiger Rat spricht über Menschen, die nicht mitentschieden haben. | Politische Vertretung kann legitim sein. Persönliche Zustimmung ist eine eigene Frage. |

Jede Szene umfasst vier Abschnitte von je 200 fiktiven Millisekunden. Mit dem Regler lässt sich der Zeitpunkt wählen. Die drei Geschwindigkeiten entsprechen 16, 4 und 0,8 Sekunden pro Szene. Die interaktive Fassung bietet beide Sprachen, einen Text zum Nachlesen und eine Gegenfrage zu jeder Aussage. Bei reduzierter Bewegung beginnt die Szene pausiert.

## Film mit Musik

Wähle **Film** und dann **Film mit Ton · 58 s**. Auf GitHub Pages und in der Offline-Datei zeichnet der Browser die drei Szenen samt Vor- und Abspann. Die Texte folgen der gewählten Sprache. Die Bildunterschrift macht den Film auch auf einem schmalen Display lesbar. Die Partitur besteht aus lokal erzeugten Klängen. Ohne Web Audio bleibt die Bildfolge bedienbar.

Mit dem Zeitregler hältst du den Film an einer beliebigen Stelle an. Bei reduzierter Bewegung startet er erst mit **Abspielen**. Ein Wechsel zu einem anderen Tab pausiert die Wiedergabe. **Zur interaktiven Ansicht** führt zu deiner Ausgangsszene und den Einwänden.

## Optionaler MP4-Export

Der Export verwendet dieselbe Zeichenroutine in deutscher Sprache. Die aufwendigere Tonspur für die MP4-Datei wird separat erzeugt. Nur für diesen Export brauchst du Playwright, Chromium, FFmpeg sowie Python mit NumPy und SciPy.

```sh
node generate.mjs
node film-render.cjs bild.mp4
python klang.py ton.wav
ffmpeg -n -i bild.mp4 -i ton.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart November-800ms.mp4
```

Der Browserpfad lässt sich über `CHROMIUM` setzen. Nur die gesonderte Serverfassung mit dem Attribut `data-film` lädt die MP4-Datei neben der Startdatei.
