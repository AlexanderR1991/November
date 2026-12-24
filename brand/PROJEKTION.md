# Wie ein Raum aus dem Gebäudeplan im Visier erscheint

Vor Zimmer 214 sieht der Trupp eine Wand. Im Hof hat die Helmkamera eines Feuerwehrmanns acht Sekunden zuvor eine erhobene Hand am Fenster erfasst. Angenommen, die Einsatzleitung ordnet dieses Fenster einem Raum im Gebäudeplan zu. Wo müssten dessen Kanten aus Sicht des Trupps im Visier erscheinen?

Die [Simulation](./projektion.js) verwendet einen fiktiven Raum und eine vorgegebene Blickrichtung. Das Drahtmodell zeigt die vermutete Lage des Raums. Ob sich die Person noch dort aufhält, bleibt offen.

## Vom Grundriss zum Bildpunkt

Wir ergänzen die Ecken des Grundrisses um Boden- und Deckenhöhe. Für jeden Eckpunkt $P=(x,y,z)$ zeigt die $x$-Achse nach rechts, die $y$-Achse den Gang hinunter und die $z$-Achse nach oben. Alle Abstände sind in Metern angegeben.

Das Auge liegt bei $C=(C_x,C_y,C_z)$. Die virtuelle Kamera blickt waagerecht und ist um den Winkel $\alpha$ von der positiven $y$-Achse nach rechts gedreht. Im Kamerasystem zeigt $X_c$ nach rechts, $Y_c$ nach unten und $Z_c$ in Blickrichtung.

$$
\begin{aligned}
X_c &= \cos\alpha\,(x-C_x)-\sin\alpha\,(y-C_y)\\
Y_c &= C_z-z\\
Z_c &= \sin\alpha\,(x-C_x)+\cos\alpha\,(y-C_y)
\end{aligned}
$$

Das ideale, entzerrte Bild misst 1000 × 600 Pixel. Der Hauptpunkt liegt bei $(500,300)$, die Brennweite beträgt $f=520$ Pixel. Die Bildkoordinaten beginnen links oben. Für $Z_c>0$ gilt

$$
u=500+520\,\frac{X_c}{Z_c},\qquad
v=300+520\,\frac{Y_c}{Z_c}.
$$

Verdoppelt sich die Tiefe bei gleichem seitlichem Abstand, halbiert sich der Abstand zur senkrechten Bildmitte. Kanten, die bis hinter das Auge reichen, müssen vor der Division an einer Ebene knapp vor dem Auge abgeschnitten werden.

## Zwei Fluchtpunkte als Gegenprobe

Verlängert man die parallelen Kanten entlang des Gangs im Bild, treffen sie sich auf dem Horizont bei $v=300$. Die quer verlaufenden Kanten treffen sich auf derselben Höhe an einem zweiten Punkt. Für $\alpha=25^\circ$ lauten die horizontalen Koordinaten

$$
\begin{aligned}
u_y &= 500-520\tan\alpha \approx 257{,}52,\\
u_x &= 500+520\cot\alpha \approx 1615{,}14.
\end{aligned}
$$

Der zweite Fluchtpunkt liegt rechts außerhalb des Bildes. Die senkrechten Kanten bleiben parallel. Blickt man genau den Gang hinunter, wandert der erste Fluchtpunkt in die Bildmitte. Die Querkanten verlaufen dann parallel im Bild.

## Was über der Wand von Zimmer 214 liegt

In der [Visieransicht bei 00:08](https://alexanderr1991.github.io/November/#brand) läuft die gleiche Rechnung mit einem anderen Beispielsatz. Der Winkel beträgt 37,5°, die Augenhöhe 1,16 m. Die Fluchtpunkte liegen bei etwa 101 und 1178 Pixeln. Die markierte Wand liegt bei $x=1{,}65$ m. Die angenommene Außenwand mit Fenster liegt bei $x=3{,}65$ m. Der Grundriss reicht von $y=1{,}34$ bis $y=4{,}05$ m. Die Raumhöhe beträgt 2,34 m. Diese Maße sind für das Standbild gewählt und stammen aus keiner Vermessung.

Die Funktion `raumHinweis` projiziert die Kanten und einen Kreis auf dem Boden. Aus dem Kreis wird im Bild eine Ellipse. Die Figur am angenommenen Fenster ist ein Symbol. Sie steht für die acht Sekunden alte Beobachtung, ihre Pose ist frei gewählt. Weder der Punkt noch der Radius des Rings geben eine gemessene Position oder ein statistisches Konfidenzintervall an. Eine Außenaufnahme allein liefert keinen Grundriss.

Foto und Zeichnung werden mit demselben Ausschnitt skaliert. An der Tür und am Maskenrand laufen die Linien aus. „PSA · Raumhinweis“ schaltet die gesamte Einblendung im Browser um. Die Wahl bleibt beim Szenenwechsel erhalten. Die Korrektur bei 00:12 oder ein simulierter Ausfall der Ortung unter „Wie sitzt der Raum im Visier?“ unterdrücken sie auch bei eingeschaltetem Schalter.

## Wann die Einblendung verschwinden muss

Für ein reales Visier müssten Gebäudeplan, Helm und Auge räumlich aufeinander abgestimmt sein. Die Helmkamera sitzt seitlich oder oberhalb des Auges. Dieser Versatz verändert die scheinbare Lage naher Kanten stärker als die entfernter Kanten. Eine feste Verschiebung um einige Pixel würde daher nur für eine bestimmte Tiefe passen.

Dreht sich der Kopf mit 40 Grad pro Sekunde, hinkt eine um 50 Millisekunden verspätete Anzeige um zwei Grad hinterher. Das entspricht nahe der Bildmitte rund 18 Pixeln und in zehn Metern Entfernung etwa 35 Zentimetern seitlicher Abweichung. Das Rechenbeispiel beschreibt keine gemessene Geräteleistung.

Sind Position, Orientierung, Zeitabgleich oder Fensterzuordnung unsicher, blendet der Entwurf die räumliche Markierung aus. Der ursprüngliche Bildausschnitt bleibt mit Aufnahmezeit und Quelle prüfbar. Die alte Aufnahme liefert keine Live-Ortung der Person.

## Technische Einordnung

- [OpenCV · Kamerakalibrierung und perspektivische Projektion](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html)
- [NIST · Erprobung der 3D-Ortung in Gebäuden](https://www.nist.gov/news-events/news/2024/01/saving-seconds-saving-lives-nist-funded-challenge-crowns-winners-3d)
- [DHS · C-THRU und Sichtunterstützung in Innenräumen](https://www.dhs.gov/sites/default/files/2023-08/23_0822_st_real_time_indoor_vis_system_fact_sheet.pdf)
