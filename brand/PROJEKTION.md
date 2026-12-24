# Wie ein Raum aus dem Gebäudeplan im Visier erscheint

Vor Zimmer 214 sieht der Trupp eine Wand. Im Hof hat die Helmkamera eines Feuerwehrmanns acht Sekunden zuvor eine erhobene Hand am Fenster erfasst. Angenommen, die Einsatzleitung ordnet dieses Fenster einem Raum im Gebäudeplan zu. Wo müssten dessen Kanten aus Sicht des Trupps im Visier erscheinen?

Die [Simulation](./projektion.js) verwendet einen fiktiven Raum und eine vorgegebene Blickrichtung. Das Drahtmodell zeigt die vermutete Lage des Raums. Ob sich die Person noch dort aufhält, bleibt offen.

## Gegenprobe am Brandbild

In den [beiden Außenansichten](./aussen.jpg) ist das Fenster links dunkel. In der Mitte steht ein Flügel offen. Nur rechts sind Flammen zu sehen. Bei 00:00 erkennt man am mittleren Fenster eine erhobene Hand und Finger auf dem Sims. Bei 00:03 liegt Rauch vor der Öffnung. Die untere Ecke ist weiter zu sehen, die Hände sind es nicht. Die Fotos legen weder die Zahl der Menschen noch ihre Bewegung oder den Brandursprung fest.

Im [Flurbild](./visier.jpg) liegt die Hofwand rechts. Wer den Flur entlangblickt, blickt damit in die Richtung, die auf dem Hofbild nach rechts führt. Das Feuer weiter vorn passt also zum rechten Nachbarfenster. Rauch steht im Flur unter der Decke. Die Blickrichtungen sind miteinander vereinbar. Der genaue Weg des Rauchs durch das Haus bleibt unbekannt.

Die beiden Koordinatensysteme sind um 90° gegeneinander gedreht. Aus dem Flur wird die Blickrichtung $+y$ zur Fassadenrichtung $+X$, die rechte Seite $+x$ zeigt zum Hof in Richtung $-Y$. Bei der angenommenen Zuordnung zum mittleren Fenster ist die Transformation für das Visierbeispiel

$$
(X,Y,Z)=(y-3{,}02,\;3{,}20-x,\;6{,}60+z).
$$

Die linke untere Ecke im Hofbild entspricht dem näheren Pfosten im Visier. Der Punkt $(3{,}20,3{,}02,0{,}50)$ liegt dann bei $P=(0,0,7{,}10)$. Das Fenster ist im Modell $1{,}62$ m breit und $2{,}02$ m hoch. Die erhobene Hand erscheint im Gegenblick links. Das Symbol steht für die vergangene Sichtung. Bei 00:12 vergleichen wir dasselbe Standbild von 00:08 nach Rücknahme der Zuordnung.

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

## Die Flucht im Bild von Zimmer 214

Unter [„Wie sitzt der Raum im Visier?“](https://alexanderr1991.github.io/November/#projektion) kannst du die Flucht direkt im Visierbild prüfen. In der Skizze kannst du die Blickrichtung ändern. Im Standbild ist die Perspektive fest. Die markanten Kanten eines KI-generierten Bildes können voneinander abweichen. Eine exakte Kamerakalibrierung lässt sich daraus nicht ableiten.

Wir schätzen die Gangrichtung aus dem Verlauf der Sockelleiste und der gegenüberliegenden Bodenlinie. Auf der Bildebene von 1000 × 600 liegt der erste Fluchtpunkt bei etwa $V_1=(158,345)$. Die Türpfosten kippen im Bild leicht nach links unten. Für die virtuelle Kamera nehmen wir eine Rollung von $4{,}2°$, eine Augenhöhe von $0{,}81$ m und eine Brennweite von $605$ Pixeln an. Diese Werte gelten nur für das Visierbild.

Mit $r$ als Rollwinkel drehen wir den Vektor vom Hauptpunkt zu $V_1$ zurück. Die verbleibenden Komponenten ergeben Nickwinkel $\beta$ und Gierwinkel $\alpha$.

$$
\begin{aligned}
(d_x,d_y)^T &= R(-r)\,(V_1-(500,300))^T,\\
\beta &= \arctan(d_y/f),\\
\alpha &= \arctan(-d_x\cos\beta/f).
\end{aligned}
$$

Nach der Gierdrehung aus dem ersten Abschnitt werden $Y_c$ und $Z_c$ um den Nickwinkel korrigiert. Der letzte Schritt rollt die Bildebene um den Hauptpunkt.

$$
\begin{aligned}
Y' &= Y_c\cos\beta+Z_c\sin\beta, & Z' &= Z_c\cos\beta-Y_c\sin\beta,\\
(u,v)^T &= (500,300)^T + \frac{f}{Z'}R(r)(X_c,Y')^T.
\end{aligned}
$$

Projizieren wir die Querrichtung mit derselben Drehung, ergibt sich $V_2\approx(1590,450)$ rechts außerhalb des Bildes. Die Bodenkante quer zum Flur läuft so fast waagerecht von $(356,464)$ nach $(542,462)$. Die längs zum Gang verlaufenden Linien zielen auf $V_1$. Der angenommene Grundriss reicht von $x=1{,}46$ bis $3{,}20$ m und von $y=2{,}10$ bis $4{,}75$ m. Die Deckenhöhe beträgt im Beispiel $2{,}70$ m.

[Die Zeichnung](./projektion.js) tastet jede Kante in kurzen Abschnitten ab. Drei leicht versetzte Kameraposen mit Winkelabweichungen bis $0{,}12°$ erzeugen eine reproduzierbare Streuung. Die kleinen Lücken und der Lichtsaum sind Darstellungsentscheidungen. Die Figur ist ein aufrechtes Symbol für die frühere Sichtung. Haltung, Standort und Ring zeigen weder eine Messung noch ein statistisches Konfidenzintervall. Die genaue Position der Person bleibt offen.

Foto und Zeichnung werden mit demselben Ausschnitt skaliert. An der Tür und am Maskenrand laufen die Linien aus. „PSA · Raumhinweis“ schaltet die Einblendung im Browser um. Die Wahl bleibt beim Szenenwechsel erhalten. Die Korrektur bei 00:12 oder ein simulierter Ausfall der Ortung unter „Wie sitzt der Raum im Visier?“ unterdrücken sie auch bei eingeschaltetem Schalter.

## Was die Kameras vom Gebäude sehen

[Das Hofmodell](./raum.js) verwendet ein eigenes Koordinatensystem in Metern. Hier zeigt $X$ entlang der Fassade, $Y$ ins Haus und $Z$ nach oben. Der Helm liegt bei $H=(-7,-12,1{,}7)$, die Drohne bei $D=H+B(0{,}8,0,0{,}6)$. Beide Kameras blicken in Richtung $+Y$. Der Regler verändert den Abstand $B$. Das Drehen des Modells bewegt nur die Ansicht.

Die [Punktwolke](./punktwolke.js) ist ein synthetisches Bestandsmodell. Die virtuellen Kameras liefern ein entzerrtes Rechenbeispiel. Die beiden KI-Bilder sind separat gestaltete Ausschnitte. Ihr Pixelversatz ist kein Messwert für die Triangulation. Für jeden Modellpunkt $Q$ rechnen wir in beiden Ansichten mit $t=Q_y+12$ und den folgenden Bildkoordinaten relativ zur Bildmitte.

$$
(u,v)=600\left(\frac{Q_x-C_x}{t},\frac{C_z-Q_z}{t}\right)
$$

Nur Punkte vor der jeweiligen Kamera und im angenommenen Bildfeld von 1312 × 792 Pixeln kommen infrage. Die Gebäudehülle sperrt Strahlen, die durch das Haus liefen. Ein Tiefenpuffer behält je Rasterzelle von 4 × 4 Pixeln die nächste Tiefe. Bis 20 cm dahinter akzeptiert das Modell noch Punkte derselben Oberfläche. Das ist eine Heuristik für die Punktdichte. An der Bildgrenze und bei streifendem Blick auf die Seitenwand wird die Darstellung schwächer.

- Orange zeigt den Beitrag der Helmkamera, Eisblau den der Drohne.
- Weiß markiert gemeinsame Modellpunkte. Der Zähler gibt an, wie viele Punkte geometrisch in beiden Ansichten sichtbar sind. Ein Bildabgleich mit echten Aufnahmen müsste die Übereinstimmung erst prüfen.
- Graphit zeigt den übrigen Bestand. Bei $B=15$ m liegt die Drohne auf $10{,}7$ m. Die vordere Dachkante mit $10{,}40$ m verdeckt die flache Dachfläche mit $10{,}04$ m. Höhere Aufbauten können sichtbar bleiben.
- In der Fassadenansicht verweist die Beschriftung „Flammen“ auf das rechte Fenster im Foto. Der Tiefenpuffer modelliert feste Oberflächen. Rauch aus den Bildern kann eine geometrisch sichtbare Stelle verdecken. Die Messfunktion liefert Modellmaße, auch auf dunklen Flächen.

Für die linke untere Fensterecke $P=(0,0,7{,}1)$ unterscheiden sich die Bildpunkte bei $B=15$ m um $(600,-450)$ Pixel. Daraus folgen $d=750$ Pixel und $t=fB/d=12$ m. Bei ausgeschalteter Kamera oder $B=0$ bleibt die Tiefe offen. Bei sehr kleinem Abstand sitzt das Drohnensymbol aus Platzgründen am Ende einer gestrichelten Hilfslinie. Der Sehstrahl beginnt weiterhin im tatsächlichen Modellpunkt.

## Wann die Einblendung verschwinden muss

Für ein reales Visier müssten Gebäudeplan, Helm und Auge räumlich aufeinander abgestimmt sein. Die Helmkamera sitzt seitlich oder oberhalb des Auges. Dieser Versatz verändert die scheinbare Lage naher Kanten stärker als die entfernter Kanten. Eine feste Verschiebung um einige Pixel würde daher nur für eine bestimmte Tiefe passen.

Dreht sich der Kopf mit 40 Grad pro Sekunde, hinkt eine um 50 Millisekunden verspätete Anzeige um zwei Grad hinterher. Das entspricht nahe der Bildmitte rund 18 Pixeln und in zehn Metern Entfernung etwa 35 Zentimetern seitlicher Abweichung. Das Rechenbeispiel beschreibt keine gemessene Geräteleistung.

Sind Position, Orientierung, Zeitabgleich oder Fensterzuordnung unsicher, blendet der Entwurf die räumliche Markierung aus. Der ursprüngliche Bildausschnitt bleibt mit Aufnahmezeit und Quelle prüfbar. Die alte Aufnahme liefert keine Live-Ortung der Person.

## Technische Einordnung

- [OpenCV · Kamerakalibrierung und perspektivische Projektion](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html)
- [NIST · Erprobung der 3D-Ortung in Gebäuden](https://www.nist.gov/news-events/news/2024/01/saving-seconds-saving-lives-nist-funded-challenge-crowns-winners-3d)
- [DHS · C-THRU und Sichtunterstützung in Innenräumen](https://www.dhs.gov/sites/default/files/2023-08/23_0822_st_real_time_indoor_vis_system_fact_sheet.pdf)
