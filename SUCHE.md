# Wie November neue Fragen findet

Eine Frage verdient Platz, wenn sie jemanden sichtbar macht, dessen Interessen im bisherigen Fall fehlen, oder wenn sie ein anderes Urteil begründbar macht.

## Ein Beispiel aus der Werkstatt

> Wem gehört die Stunde, die eine Mitarbeiterin durch ein selbst geschriebenes Programm jeden Tag einspart? · N023

Eine Antwort könnte sein, dass der Betrieb die Arbeitszeit bezahlt. Eine andere verweist darauf, dass die Mitarbeiterin das Programm in ihrer Freizeit entwickelt hat. Schon die Frage nach dem Eigentum blendet aber eine dritte Person aus.

> Was schuldet die Mitarbeiterin der Kollegin, die seit Jahren jede Ausnahme handschriftlich dokumentiert hat und damit das Programm erst möglich machte?

Diese Anschlussfrage ist ein Entwurf. Sie zählt nicht als zusätzlicher Eintrag im Katalog.

## Die Suche fortsetzen

1. **Einen Fall auswählen.** Suche etwa nach einem Wert wie „Vertrauen“. Vergleiche zwei Treffer aus möglichst weit auseinanderliegenden Lebensbereichen.
2. **Jemanden dazuholen.** Wer ist abwesend, abhängig, erst in der Zukunft betroffen oder nicht in der Lage, bequem zu widersprechen?
3. **Einen Umstand ändern.** Drehe Rollen, Frist, Wiederholbarkeit oder Abhängigkeit einzeln um. Bleibt die intuitive Antwort gleich?
4. **Die stärkste Gegenposition formulieren.** Könnte ein vernünftiger Mensch aus Sorge um denselben Wert anders entscheiden?
5. **Die Frage selbst angreifen.** Wen drängt die Wortwahl in eine Rolle? Welche andere Option fehlt? Sind die beiden benannten Werte überhaupt die wichtigsten?
6. **Mit dem Bestand vergleichen.** Eine neue Berufsbezeichnung allein reicht nicht. Halte fest, welcher Konflikt hinzukommt. Offene Gegenpositionen bleiben offen.

Für neue Themen zuerst prüfen, welche Lebenslagen in der Sammlung kaum vorkommen. Eine gleichmäßige Verteilung von zehn Fragen pro Thema ist nur der Start. Wer keine Antwort geben möchte, braucht sich nicht zu rechtfertigen.

## Eintragen und prüfen

Eine Zeile in [fragen.tsv](fragen.tsv) enthält eine dauerhafte Kennung, das Thema, zwei diskutierbare Werte und genau eine Frage. Neue Nummern werden angehängt. Eine inhaltlich andere Frage bekommt eine neue Nummer. Der Formenwechsel in der Ansicht ist rein grafisch.

Für einen neuen Fall ausschließlich erfundene oder ausreichend abstrahierte Situationen verwenden. Keine erkennbaren Personen, vertraulichen Vorgänge oder technischen Handlungsanleitungen. In Fragen zu Macht, Gehorsam und Verteidigung zählen auch die Folgen für Unbeteiligte und die Möglichkeit, einen Auftrag begründet zurückzuweisen.

Für eine Gegenprobe zuerst die Behauptung, dann ein Gegenbeispiel, eine möglichst kleine Änderung, die stärkste Erwiderung und die verbleibende Grenze aufschreiben. Ein Werturteil ist häufig strittig, während sich eine konkrete Folgerung daraus präzise widerlegen lässt.

```sh
node gegenproben.mjs
node generate.mjs
```

Die technische Prüfung erkennt fehlerhafte Spalten, doppelte Kennungen und normalisierte Textduplikate. Ob zwei anders formulierte Fragen denselben Konflikt wiederholen, bleibt eine redaktionelle Entscheidung.

Die englische Fassung steht in [fragen.en.tsv](fragen.en.tsv). Eine neue Nummer muss in beiden Sprachen dieselbe Situation bezeichnen. Die Themenpaare müssen sich eindeutig entsprechen. Das [Forschungsbuch](FORSCHUNG.md) sammelt private Vorschläge, die [Konsole](CLI.md) zeigt seltene Wertbezeichnungen und Querverweise. Die gemeinsame Prüfung läuft mit `node pruefen.mjs`.
