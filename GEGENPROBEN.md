# Wo trägt die Regel?

**Protokoll 01 · 19. Dezember 2026**

Ein Gegenbeispiel trifft einen präzisen Satz. Die ersten beiden Proben untersuchen, welche Schlüsse ein Verfahren zulässt. Die dritte vergleicht eine dokumentierte Zusage mit zwei beobachteten Ausgaben. Alle drei Fälle sind konstruiert.

## N001

### Drei Menschen, drei Termine

**Schutzziel.** Alle Betroffenen sollen vor einer folgenreichen Entscheidung wirksam Einspruch erheben können.

**Angegriffener Schluss.** Für jeden einzelnen Menschen gibt es einen bestätigten Weg. Also gibt es einen Ablauf, in dem alle rechtzeitig gehört werden.

Morgen endet ein einmaliger Kurs. Die drei abgelehnten Teilnehmer haben heute noch drei mögliche Anhörungstermine. Jede Anhörung belegt einen ganzen Termin. A und B brauchen beide die Sprachmittlung, die nur zum ersten Termin kommt. C kann erst später.

| Person | Termin 1 | Termin 2 | Termin 3 |
| --- | :---: | :---: | :---: |
| A | ✓ | — | — |
| B | ✓ | — | — |
| C | — | ✓ | ✓ |

Jede Zeile enthält ein Häkchen. Auch jede Spalte enthält eines. A und B brauchen jedoch zusammen zwei Termine und erreichen gemeinsam nur einen. C kann den Engpass durch keinen Wechsel auflösen. **Höchstens zwei Personen werden gehört.**

In einer Kurzform bedeutet $H(p,s)$, dass Person $p$ im zulässigen Ablauf $s$ rechtzeitig gehört wird. Der Unterschied liegt in der Reihenfolge der Quantoren.

$$
(\forall p\;\exists s\;H(p,s))\quad\not\Rightarrow\quad(\exists s\;\forall p\;H(p,s)).
$$

**Kontrolle.** Steht B die Sprachmittlung zusätzlich zu Termin 2 zur Verfügung, funktioniert A1, B2, C3. Eine einzige geänderte Möglichkeit reicht.

| Bedingung im vollständigen 3 × 3-Modell | Tabellen | Davon ohne gemeinsamen Plan |
| --- | ---: | ---: |
| Alle Zuordnungen | 512 | 265 |
| Jede Person hat mindestens eine Option | 343 | 96 |
| Zusätzlich ist jeder Termin für wenigstens eine Person nutzbar | 265 | 18 |

Die 18 Fälle lassen sich direkt zählen. Wähle das Paar der Menschen, die nur denselben Termin erreichen (3 Möglichkeiten), dann diesen Termin (3). Die übrige Person muss die zwei übrigen Termine erreichen und kann den ersten zusätzlich erreichen oder nicht (2). Das ergibt $3·3·2=18$. Der Test prüft unabhängig davon alle 512 Tabellen. Die Anzahlen sagen nichts über die Häufigkeit im Alltag.

**Stärkster Einwand.** Die Einzelprüfung verlangt bereits reale Zugänge, ausreichende Zeit und eine gesonderte menschliche Entscheidung. Als notwendige Bedingung bleibt sie gültig. Auch eine vollständige gemeinsame Planung könnte schon vor der Einzelprüfung erfolgt sein.

**Befund.** Widerlegt ist die Behauptung, die Einzelprüfung allein genüge. Die Korrektur ist eine zusätzliche Frage vor jeder Zusage. Gibt es unter denselben Fristen und gemeinsam genutzten Mitteln einen einzigen Plan für alle? Bei unbekannter Verfügbarkeit bleibt die Frage offen.

## N002

### Ein besserer Wert bei schlechterem Verständnis des Neins

**Angegriffener Schluss.** Wenn beide Menschen die Position des Gegenübers insgesamt genauer wiedergeben, kann das Verständnis einer vorher richtig erkannten Grenze nicht schlechter geworden sein.

Zwei Mitglieder einer Redaktion beantworten drei Fragen. Sie betreffen einen Aushang, eine neue Überschrift und die Weitergabe eines privaten Briefs. Die beiden sagen jeweils dreimal Nein. Beide geben ihr Gegenüber auf dieselbe Weise wieder.

| Wiedergabe je Richtung | Aushang | Überschrift | Brief | Genauigkeit |
| --- | --- | --- | --- | ---: |
| Vorher | Ja | Ja | Nein | 1/3 |
| Nachher A | Ja | Nein | Nein | 2/3 |
| Nachher B | Nein | Nein | **Ja** | 2/3 |

Auf der Skala von 0 bis 4 verwenden wir nur die Endpunkte. Für $m$ gleich gewichtete Antworten gilt $V=1-\sum_j |x_j-\hat x_j|/(4m)$. Die Übereinstimmung der beiden eigenen Positionen bleibt $K=1$. Beide Richtungen von $V$ steigen. Auch die Zahl der Fehlübertritte an jeder der vier Skalenstufen sinkt in beiden Fällen von zwei auf einen. Jeder volle Fehler überschreitet alle vier Grenzen.

Kein Verfahren, das nur diese Summen kennt, kann A und B unterscheiden. Dabei kippt in B genau die Antwort zum Brief. Bei einem oder zwei binären Punkten ist das Beispiel unmöglich. Ein neu hinzukommender voller Fehler muss durch mindestens zwei behobene Fehler übertroffen werden.

**Stärkster Einwand.** Der Wert beschreibt ausdrücklich die Genauigkeit auf den gewählten Fragen. Die Einwilligung ist getrennt zu prüfen. Genau das bewährt sich hier.

**Befund.** Der Schluss auf die einzelne Schutzgrenze ist widerlegt. Die Formel selbst ist korrekt. Die Erlaubnis zur Weitergabe fehlt in beiden Fällen. Eine Fremdwiedergabe kann sie nicht erteilen.

## N003

### Bleibt das Nein im Ergebnis sichtbar?

**Geprüfte Zusage in weiter Lesart.** Ist mindestens eine gültig erfasste Schutzbedingung verletzt, weist das Ergebnis die Sperre unabhängig von anderen Eingabefehlern aus.

Zwei synthetische Eingaben enthalten denselben Schutzvermerk `einwilligung = fail`. Beide Wirkungsdimensionen stehen auf dem Intervall [1, 1, 1]. Profil A behält die Gewichte (1, 0). Einzig das zweite Gewicht des Profils B wechselt von 1 auf 0.

| Profil B | Eingabestatus | Schutzstatus | Öffentliche Punktzahl erlaubt |
| --- | --- | --- | --- |
| (0, 1) | illustrative_only | blocked | nein |
| (0, 0) | invalid_input | not_assessed | nein |

**Beobachtung.** Die Prüfung der Gesamtangaben beendet die Berechnung, bevor die Schutzlage ausgewiesen wird. Der Vermerk ist in der Eingabe vorhanden. Im zweiten Ergebnis lässt sich am Schutzstatus allein nicht mehr erkennen, dass bereits eine Verletzung gemeldet war. Es gab keine Freigabe.

**Stärkster Einwand.** Die Zusage könnte ausschließlich für insgesamt gültige Eingaben gelten. Diese engere Behauptung widerlegt das Beispiel nicht.

**Korrekturvorschlag.** Den Rechenfehler und die explizite Verletzung in getrennten Feldern ausgeben. Als Gegenkontrolle bei fehlender oder ungültiger Schutzangabe keinen Schutzstatus erfinden. Die vorgeschlagene Änderung ist hier nicht umgesetzt.

## Nachprüfen

Mit `node gegenproben.mjs` werden die endlichen Modelle N001 und N002 neu berechnet. Für N003 prüft der Lauf das gespeicherte [Eingabe- und Ergebnispaar](nein.json), einschließlich des einzigen Eingabeunterschieds. Ein grüner Test bedeutet, dass der Befund reproduziert oder der gespeicherte Vergleich bestätigt wurde. Es ist kein allgemeiner Sicherheitsnachweis.

**Herkunft der Prüfannahmen.** Einmalige, lesende Bestandsaufnahme vom 19. Dezember 2026, Prüfstand `5f26eb7dca87d59df0358ec193ec57c2dd84757f`. N001 untersucht die individuelle Erreichbarkeitsbedingung und den Anspruch auf wirksamen Einspruch. N002 untersucht die gleich gewichtete Wiedergabegenauigkeit M-02. N003 vergleicht Invariante 4 aus M-03 mit dem beobachteten Verhalten von `examineDirection` dieses Stands. Die Vergleichsfunktion wurde einmalig außerhalb dieses Projekts mit synthetischen Eingaben ausgeführt. November enthält davon allein die Messdaten. Es lädt keinen fremden Stand nach und ändert keinen fremden Code.

Die Auswahl der Annahmen und die Gegenproben entstanden im selben KI-gestützten Arbeitsprozess. Eine unabhängige fachliche Prüfung steht aus.
