# Die Stimme im Ohr

**November · Entscheidungsvorlage für einen Landesversuch in Sachsen · 24.12.2026**

**Entscheidungsvorschlag.** Der Freistaat und die Träger der Leitstellen prüfen gemeinsam einen zweijährigen Versuch mit einer selbst betriebenen KI. Für die Planung setzen wir **13,46 Mio. € netto** inklusive Aufbaureserve an. Zunächst sind Teilnahme, Lastprofil und Angebote für die Schnittstellen zu klären. Der Vorschlag umfasst ausschließlich fiktive Einsätze im getrennten Netz.

[Übung „Aufmerksamkeit“ öffnen](aufmerksamkeit/index.html) · [Kalkulation](https://alexanderr1991.github.io/November/ausbau/) · [Zum Projekt](README.md)

## Warum eine Stimme?

Vor dem brennenden Hotel zählt die Hotelleitung 48 Gäste. Genau so viele hat das Hotel einquartiert. In der Leitstelle liegt noch der Anruf des Nachtportiers. Er hat vor dem Alarm die Wäscherei für die Nachtschicht aufgeschlossen.

> „Die Gästeliste ist vollständig. Wer hat die Nachtschicht der Wäscherei gesehen?“

Erst zusammen machen diese Meldungen eine Lücke sichtbar. Eine KI könnte in vielen autorisierten Meldungen zugleich nach solchen Zusammenhängen suchen. Über einen kurzen, geprüften Hinweis im Ohr könnten sie auch die Person erreichen, die gerade beide Hände braucht.

**Die Gegenprobe.** Während die Stimme spricht, geht ein wichtiger Funkspruch unter. Selbst ein sachlich richtiger Hinweis kann dann schaden. Im Versuch zählen beide Folgen.

## Wer am Tisch gebraucht wird

[Sachsen nennt fünf Integrierte Regionalleitstellen](https://www.bevoelkerungsschutz.sachsen.de/notfall-notruf-3974.html). Wir schlagen je einen getrennten Testzugang, zwei Wachen und sechs Übungsfahrzeuge je Leitstelle vor. Teilnahme, Finanzierung und spätere Nutzung sind offen. November stellt eine Referenzarchitektur und fiktive Beispiele bereit.

---

## Was in zwei Jahren entstehen soll

### Monate 1 bis 6 · Zwei Standorte einrichten

Jeder Standort erhält einen eigenen Kubernetes-Cluster mit zwei KI-Servern zu je vier GPUs. Nur ein Standort darf schreiben. November bündelt die Prüfungen je Einsatz. Für jeden Prüfschritt läuft ein eigener Job mit dem Prüfprogramm im Container. Die Übungsleitung prüft Quellen und Wortlaut und gibt die Fassung für bestimmte Empfänger frei.

### Monate 7 bis 18 · Dilemmata nachspielen

| Bereich | Was die erste Meldung verdeckt |
| --- | --- |
| Gebäudebrand | Die Gäste sind gezählt. Ob die Nachtschicht draußen ist, bleibt offen. |
| Polizei | Eine vermisste Erwachsene bittet um ein Lebenszeichen an die Familie und um Vertraulichkeit ihres Aufenthaltsorts. |
| THW | Sammelpunkt und Rückhaltefläche tragen verschiedene Namen für denselben Ort. |
| Rettungswagen | Die Tochter kam um 08:10 nach Hause. Wann sich die Sprache des Vaters veränderte, weiß sie nicht. |
| Bergrettung | Das Gerät bewegt sich talwärts. Ein Begleiter hat beide Telefone dabei. |
| Seenotrettung | Die Zahl der Geretteten stimmt. Einer kam vom Nachbarboot. |

Die sechs Perspektiven dienen dem Entwurf von Übungen. Die Planung für Sachsen beinhaltet weder eine gemeinsame Datenbank dieser Organisationen noch einen Zuständigkeitswechsel.

### Monate 19 bis 24 · Den Ausfall prüfen

Einen Standort abschalten, eine Freigabe zurückziehen, ein Fahrzeug vom Netz nehmen. Die Übungsleitung prüft nach Rückkehr der Verbindung, ob eine alte Fassung wieder auftaucht. Unabhängige Prüfer legen die Ergebnisse nach Rolle offen. Die Beteiligten entscheiden über Ende, Überarbeitung oder einen weiteren Versuch.

---

## Wie wir herausfinden, ob die Stimme hilft

Die Versuchsteams bearbeiten vergleichbare Fälle. Die Reihenfolge wechselt zwischen gewohnter digitaler Anzeige, zusätzlichem KI-Text und demselben Text als Sprachhinweis. Vorher hält eine unabhängige Gruppe für jeden Fall fest, was bekannt ist, was offenbleiben muss und wann eine Unterbrechung schadet.

| Prüfgröße | Auswertung je Rolle und Variante |
| --- | --- |
| Überblick | Übersehene Widersprüche je tatsächlich vorhandenem Widerspruch |
| Verlässlichkeit | Falsche Zuordnungen und unbelegte Aussagen je Hinweis |
| Aufmerksamkeit | Verpasste Funksprüche je relevanter Durchsage, Unterbrechungen je Minute |
| Kontrolle | Ungewollte Ausgaben nach Stummschaltung oder Widerruf je Versuch |
| Aufwand | Rückfragen, Nacharbeit und Zeit bis zur Korrektur beim letzten Empfänger |

Die Auswertung erfasst Fallzahlen, Ausfälle, Median, 95. Perzentil und längste Zeit. Eine schnelle Antwort gleicht keinen zusätzlichen Fehler aus. Ergebnisse getrennt je Rolle berichten, auch wenn sie der erhofften Wirkung widersprechen.

### Last und Wirkung getrennt messen

1.000 strukturierte Meldungen in zehn Sekunden einspeisen. Mindestens 950 sollen innerhalb von 500 Millisekunden ab Servereingang auf der Prüfansicht stehen. Fehlende Anzeigen als Fehler zählen. Sprachverarbeitung, menschliche Prüfung und Empfang im Fahrzeug separat messen.

Parallel zehn fiktive Textfälle mit je einem Entwurf alle zehn Sekunden einspielen. Bei Ausfall eines Standorts muss der andere zunächst eine Anfrage pro Sekunde, danach die dreifache Last bewältigen. Das sind Testziele. Für die beiden Cluster liegen keine Messwerte vor.

---

## Wer die Verantwortung trägt

| Beteiligte | Aufgabe im vorgeschlagenen Versuch |
| --- | --- |
| Freistaat und Träger | Versuchszweck, Mittel, Rückbau und Zuständigkeit festlegen. Jede Stelle entscheidet über ihre Teilnahme. |
| Leitstellen und Hersteller | Getrennte Testzugänge, fiktive Meldungen, Versionen und Rücknahmen bereitstellen. |
| Betriebsteam | Modellversionen, Ausfälle, Löschung und Wiederanlauf prüfen. Die bestehende Infrastruktur bleibt unabhängig. |
| Übungsleitung | Belege und Berechtigung vor jeder Weitergabe prüfen. Eine Freigabe gilt für genau eine Fassung und einen Empfängerkreis. |
| Einsatzkräfte | Die Stimme jederzeit ausschalten, einen Hinweis anfechten und den bisherigen Ablauf weiter nutzen können. |
| Externe Prüfer | Gegenproben und anonymisierte Gruppenergebnisse dokumentieren. Auch Belastung und Nachteile durch die Assistenz veröffentlichen. |

### Wann der Versuch endet

Bei echten Einsatzdaten, falschem Empfänger, einer Ausgabe trotz Widerruf oder Stummschaltung und bei einer durch die Stimme verdeckten wichtigen Durchsage wird die betroffene Erprobung gestoppt. Erst nach Ursachenklärung und erfolgreicher Wiederholungsprüfung darf sie weitergehen.

### Grenzen des Auftrags

Kein Zugriff auf Notruf oder BOS-Funk, keine automatische Alarmierung, Priorisierung, Personenbewertung oder Triage. Die Übungsprotokolle werden nach der Auswertung gelöscht. Für jede spätere Nutzung wären Zweck, Rechtsgrundlage, Datenschutz, Arbeitsschutz und Freigabe gesondert zu prüfen. Maßgeblich für die Prüfung der Funktion sind unter anderem [Artikel 6](https://ai-act-service-desk.ec.europa.eu/de/ai-act/article-6) und [Anhang III](https://ai-act-service-desk.ec.europa.eu/de/ai-act/annex-3) der KI-Verordnung.

---

## Was der Landesversuch kosten könnte

Planwerte in Euro 2026 ohne Umsatzsteuer. Die Rechnung umfasst fünf Testanbindungen, zehn Wachen, 30 Fahrzeuge und 90 Audio-Sets. Das Übungsnetz ist für die gesamten 24 Monate parallel zur Entwicklung kalkuliert.

| Position | Ansatz | Euro |
| --- | --- | --- |
| Aufbau vor Reserve | einmalig | 6.533.500 |
| Reserve auf den Aufbau | 25 % | 1.633.375 |
| Betrieb einschließlich Personal | 2 × 2.647.458 | 5.294.916 |
| **Landesversuch insgesamt** | **24 Monate** | **13.461.791** |

### Welcher Anteil auf die KI entfällt

**2.855.320 € für Sprach- und Text-KI sind bereits in der Summe enthalten.** Davon entfallen 1.850.000 € auf Sprachintegration, vier Server, Clusternetz und anteilige Reserve. Der jährliche KI-Betrieb umfasst zwei Stellen, Modellsupport, Ersatz und Strom für zusammen 502.660 €.

Eine [Ausschreibung der Universität Koblenz](https://oeffentlichevergabe.de/api/notices/3fb45313-8175-49df-b975-0f03ac2e2244?format=pdf) begrenzt drei Server mit je vier GPUs auf zusammen 420.168 € netto. Wir verwenden gerundet 140.000 € je Knoten als Vergleichswert. Ein Angebot für November steht aus.

Der optionale [Bildversuch](https://alexanderr1991.github.io/November/ausbau/#brandkosten) mit drei simulierten Kameras kostet bei freier Serverkapazität zusätzlich 575.000 € Aufbau und zweimal 70.000 € Betrieb. Zusammen 14.176.791 € netto. Ein weiterer Server je Standort erhöht diese Variante auf 14.669.451 €. Ein Lasttest steht aus.

### Welche Annahmen den Betrag verändern

Zwölf Betriebsstellen zu je 130.000 € Vollkosten und ein Vertrag mit einem bestehenden Schichtdienst sind angesetzt. Ein eigener durchgehend besetzter IT-Platz erhöht die Gesamtsumme um 1,33 Mio. €. Die [DFG-Personalmittelsätze](https://www.dfg.de/resource/blob/368644/60-12-2026-de.pdf) geben einen Vergleich für Arbeitgeberkosten ohne unsere zusätzlichen Betriebsannahmen.

Bei gleicher Stückzahl ergeben zwei Varianten für Projektstunden, Reserve, Serverpreis und Personalkosten rund 11,14 bzw. 16,90 Mio. €. Das ist keine Preisobergrenze. Rechenzentren werden vorausgesetzt. Vor einer Mittelbindung sind Angebote, Leistungsaufnahme, Schichtpläne und die Abgrenzung zum Bestand zu prüfen. Der [Kostenrechner](https://alexanderr1991.github.io/November/ausbau/) legt alle Mengen und Einzelpreise offen.
