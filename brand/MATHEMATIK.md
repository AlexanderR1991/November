# Die Mathematik der Fensterecke P

[Rechenprobe auf Deutsch](https://alexanderr1991.github.io/November/#mathematik) · [Worked example in English](https://alexanderr1991.github.io/November/?lang=en#mathematik) · [Code](mathematik.js) · [Tests](mathematik.test.mjs)

**Geltungsbereich.** Für drei bekannte, parallele Lochkameras und die Bildpunkte einer ruhenden Ecke lassen sich Ort, Verträglichkeit der Eingaben und das Bild eines vorgegebenen Gauß-Ellipsoids berechnen. Die Fotos dienen der Erzählung. Der Browser extrahiert daraus keine Korrespondenzen für diese Probe.

**English.** The claim covers triangulation, consistency bounds and the projection of one specified Gaussian for three aligned pinhole cameras. Inputs are synthetic. Shift all three image points down ten pixels and the height drops from 7.10 m to 6.90 m with zero reprojection error. This example does not validate feature matching, physical calibration, person detection, scene learning or live operation in smoke.

## 1. Vom Bildpunkt in den Hof

Die Probe übernimmt die [Kamerapositionen](punktwolke.js) bei 15 m Abstand zwischen Helm und Drohne. Die Blickrichtung ist $+Y$, die Höhe wächst mit $Z$. Bildkoordinaten zählen vom Hauptpunkt nach rechts und unten. Im entzerrten Mastbild liegt die Mitte des Ausschnitts bei $u=-600$ px. Alle Längen sind in Metern, die Brennweite ist $f=600$ Pixel. Die Probe bleibt beim Drehen und Verstellen der großen Punktwolke unverändert.

| Blick | Kamera $(X_i,Y_i,Z_i)$ | Eingabe $(u_i,v_i)$ in px |
| --- | --- | --- |
| Helm | $(-7,-12,1.7)$ | $(350,-270)$ |
| Drohne | $(5,-12,10.7)$ | $(-250,180)$ |
| LF-Mast | $(20,-12,6.2)$ | $(-1000,-45)$ |

Für $P=(X,Y,Z)$ ist die gemeinsame Tiefe $T=Y+12>0$. Mit $c_i=(X_i,Z_i)$, $q_i=(-u_i,v_i)$, $p=(X,Z)$ und $s=f/T$ gilt

$$
u_i=f\frac{X-X_i}{T},\qquad v_i=f\frac{Z_i-Z}{T},\qquad q_i=s(c_i-p).
$$

Abziehen der Mittelwerte beseitigt den unbekannten Achsenabschnitt. Die Ableitung der Summe der quadrierten Bildabweichungen nach $s$ verschwindet genau bei

$$
A=\sum_i\lVert c_i-\bar c\rVert^2,\quad
s=\frac{\sum_i(c_i-\bar c)^\top(q_i-\bar q)}{A},\quad
p=\bar c-\bar q/s,\qquad Y=f/s-12.
$$

Mit $A>0$ ist die zweite Ableitung $2A$ positiv. Bei $A=0$ fehlt eine Basis, bei $s\leq0$ eine endliche positive Tiefe. Im Ausgangsfall gilt $A=406.5$, $s=50$ px/m, $T=12$ m und $P=(0,0,7.10)$ m. Die Sollhöhe stammt aus dem vorgegebenen Gebäudemodell. Sie geht nicht als Eingabe in die Ausgleichsrechnung ein. Eine andere Kameradrehung oder unterschiedliche Tiefen der Kamerastandorte erfordern ein allgemeineres Projektionsmodell.

## 2. Welche Tiefen sind bei einem Pixel Toleranz möglich?

Angenommen, jede einzelne Koordinate darf um höchstens $e=1$ px abweichen. Bei festem $s$ muss für jede Achse $k$ ein gemeinsamer Achsenabschnitt in allen Intervallen $[q_{ik}-s c_{ik}-e,\ q_{ik}-s c_{ik}+e]$ liegen. Intervalle auf der Zahlengeraden haben genau dann einen gemeinsamen Schnitt, wenn sich je zwei schneiden. Denn die größte Untergrenze darf die kleinste Obergrenze nicht übersteigen. Also genügt es, für jedes Kamerapaar und beide Achsen zu fordern

$$
|\Delta q_k-s\Delta c_k|\leq 2e.
$$

Für $\Delta c_k\ne0$ ergibt sich ein Intervall um $\Delta q_k/\Delta c_k$ mit Radius $2e/|\Delta c_k|$. Bei $\Delta c_k=0$ muss $|\Delta q_k|\leq2e$ gelten. Der Schnitt aller Bedingungen mit $s>0$ liefert die zulässigen Steigungen. Ein leerer Schnitt ist ein Widerspruch. Ohne positive Untergrenze ist die Tiefe nach oben unbeschränkt. Ansonsten gilt

$$
T\in[f/s_{\max}, f/s_{\min}].
$$

Hier liefert der horizontale Abstand von 27 m zwischen Helm und Mast die engsten Grenzen. Die anderen Bedingungen lassen beide Endpunkte zu.

$$
s\in[1348/27,1352/27],\qquad T\in[16200/1352,16200/1348]\ \mathrm{m}\approx[11.982,12.018]\ \mathrm{m}.
$$

Das ist eine bedingte geometrische Menge. Sie enthält keine Wahrscheinlichkeit und berücksichtigt keine Kamerafehler. Die [Störprobe im Hauptmodell](PROJEKTION.md) variiert stattdessen einen einzigen effektiven Versatz. Beim Vergleich von Intervallgrenzen fängt der Code Rundungsdifferenzen bis zum 16-Fachen der relativen Maschinengenauigkeit ab.

## 3. Wenn alle Kameras dasselbe falsch sehen

Der zurückprojizierte Bildpunkt heißt $\hat b_i$ und die Eingabe $b_i=(u_i,v_i)$. Der angezeigte Bildfehler ist die Wurzel aus dem Mittel der quadrierten euklidischen Abstände.

$$
E=\sqrt{\frac1n\sum_i\lVert\hat b_i-b_i\rVert^2}.
$$

| Änderung | Bildfehler | Höhe | Warum? |
| --- | ---: | ---: | --- |
| Keine | 0 px | 7,10 m | Alle Bildstrahlen treffen P. |
| Mast um 10 px tiefer | 4,71 px | offen | Kein Punkt erfüllt alle Toleranzen. |
| Alle um 10 px tiefer | 0 px | 6,90 m | Der gemeinsame Fehler fällt beim Zentrieren heraus. |
| Nur Helm | offen | offen | Ein Strahl legt keine Tiefe fest. |

Der Mast liegt in der mittleren Kamerahöhe. Sein vertikaler Fehler verändert daher die geschätzte Steigung hier nicht. Der vertikale Restfehler hat zweimal den Betrag $10/3$ und einmal $20/3$ px. Bei der gemeinsamen Verschiebung bleibt die Steigung ebenfalls gleich, aber $\Delta Z=-10/50=-0.20$ m. Ein unabhängiger Höhenbezug könnte diesen Fehler aufdecken.

Die Oberfläche zeigt nur dann eine Höhe, wenn die Tiefe beschränkt ist und der berechnete Punkt jede Koordinatentoleranz einhält. Ein unzulässiger Ausgleichspunkt bleibt als blaue Diagnose sichtbar. Ein anderer zulässiger Punkt wäre bei anderen Daten trotz unzulässiger Ausgleichslösung denkbar. Bei weniger als zwei unabhängigen Blicken bleibt die Ortsangabe aus.

## 4. Wie der blaue Fleck berechnet wird

Wir setzen um die rekonstruierte Ecke ein Ellipsoid mit festen Standardabweichungen $(0.04,0.02,0.012)$ m in Kamerarichtung rechts, unten, vorwärts. Seine Form beschreibt die Darstellung. Die Unsicherheit der Position folgt daraus nicht. Für die Kamera-Kovarianz $\Sigma=\operatorname{diag}(\sigma_x^2,\sigma_y^2,\sigma_z^2)$ ergibt die Linearisierung der Perspektive am Mittelpunkt

$$
J=\begin{pmatrix}f/T&0&-u/T\\0&f/T&-v/T\end{pmatrix},
\qquad S=J\Sigma J^\top.
$$

Bei einer Welt-Kovarianz käme vorher die Rotation in die Kameraachsen hinzu. Für die Helmkamera im Ausgangsfall ergibt sich in Quadratpixeln

$$
S=\begin{pmatrix}4.1225&-0.0945\\-0.0945&1.0729\end{pmatrix},\qquad \det S=4.4141.
$$

Für einen Pixelabstand $d$ vom projizierten Mittelpunkt gilt $\alpha(d)=0.8\exp(-d^\top S^{-1}d/2)$. Im Zentrum ist $\alpha=0.8$, zwei Pixel rechts davon rund $0.4920$. Für nach Tiefe sortierte Flecken mit Farbwerten $C_i$ und Hintergrund $C_0$ gilt kanalweise

$$
C=\sum_i C_i\alpha_i\prod_{j<i}(1-\alpha_j)+C_0\prod_i(1-\alpha_i).
$$

Die drei Lupen berechnen für jede Kamera einen Fleck vor dunklem Grund. Es ist eine lokale Näherung erster Ordnung ohne zusätzlichen Bildfilter. Bei doppeltem Abstand entlang eines Sehstrahls und doppelten Radien bleibt das Einzelbild identisch. Dann halbiert sich $J$ und $\Sigma$ vervierfacht sich. Eine schöne Projektion belegt keine eindeutige Tiefe.

## 5. Vom Rechenbeispiel zur Einsatzfrage

Die [Kantenrechnung](raster.js) vergleicht Helligkeiten. Die [Visierprojektion](PROJEKTION.md) braucht einen unabhängig bestätigten Planbezug. Dass die Ecke sichtbar bleibt, aktualisiert den Zeitpunkt der Handbeobachtung nicht. Bei 00:08 ist die Sichtung von 00:00 acht Sekunden alt. Der Zeitpunkt der Aufnahme und der Zeitpunkt der Anzeige müssen dafür auf eine gemeinsame Uhr bezogen sein.

Für eine Rekonstruktion aus Videodaten wären Kamerakalibrierung, Zeitabgleich, belastbare Punktzuordnung, Schätzung der Kamerabewegung, Trennung von Rauch und bewegten Objekten sowie das Anpassen vieler Gaußparameter an die Bilder gesondert zu prüfen. Für einen Versuch mit markierten Referenzpunkten wären Höhenfehler, fälschlich akzeptierte Zuordnungen, Ausfälle und die Zeit von der Aufnahme bis zur Anzeige gemeinsam zu protokollieren. Dieses Beispiel belegt weder eine Erkennung von Menschen noch eine Einsatzreife oder eine bestimmte Latenz.

## Nachrechnen

Im Repository mit Node.js 24 ausführen.

~~~sh
node --test brand/mathematik.test.mjs brand/kameras.test.mjs
~~~

Die [Gegenproben](mathematik.test.mjs) prüfen unter anderem alle 64 Kombinationen von ±1 px an den sechs Eingabekoordinaten, die beiden Intervallgrenzen, den Ausfall zweier Kameras, die Bildkovarianz und die Reihenfolge der Farbmischung.

- [Kerbl et al. · 3D Gaussian Splatting for Real-Time Radiance Field Rendering](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) · Projektion und Überlagerung, Gleichungen 3 bis 6.
- [gsplat · Rasterization](https://docs.gsplat.studio/main/apis/rasterization.html) · Jacobi-Matrix und Bildkovarianz.
- [Huang et al. · 2D Gaussian Splatting for Geometrically Accurate Radiance Fields](https://surfsplatting.github.io/) · Grenzen der Oberflächentreue von 3D-Gaußmodellen.
