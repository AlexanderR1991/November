# November im Terminal

Im Projektordner genügt Node.js ab Version 22. Das Programm liest ausschließlich die mitgelieferten Dateien. Es speichert keine Suchanfragen. Die verwendete Shell kann einen Befehlsverlauf führen. Verwende erfundene Beispiele.

## Einen Gedanken verfolgen

~~~sh
node erkunden.mjs suche "Vertrauen"
node erkunden.mjs quer N001
node erkunden.mjs bestand --limit 10
~~~

**Suche** zeigt zu jeder Frage die Wörter, die den Treffer erklären. Auch eine einzelne ID ist möglich. Das lokale Modell lernt die Themen bei jedem Suchaufruf neu. Seine Reihenfolge beschreibt sprachliche Nähe. Welche Frage Vorrang verdient, bleibt offen.

**Quer** führt von N001 zu N012. In beiden Fragen geht es um Gleichbehandlung. Bei der ersten fehlt Zeit, bei der zweiten sind Schulen unterschiedlich ausgestattet. Was wäre in beiden Fällen eine faire Verteilung, wenn jemand mit dem gleichen Anteil weniger anfangen kann?

Ein Querverweis erfordert einen gemeinsamen Wert in einem anderen Thema. Zwei Übereinstimmungen stehen vor einer, danach ordnen wir nach ID. Großschreibung und unterschiedliche Unicode-Schreibweisen desselben Buchstabens spielen keine Rolle. Synonyme bleiben getrennt. Auch gleichlautende Begriffe können Verschiedenes bedeuten.

**Bestand** zählt die Fragen, Themen und Wertbezeichnungen der gewählten Sprache. Es zeigt zuerst die Werte, die nur einmal vorkommen, dann weitere, die auf ein Thema beschränkt bleiben. Eine mögliche Übung besteht darin, einen solchen Wert in einem anderen Thema zu suchen und eine bisher übersehene Person zu benennen. Seltenheit allein belegt keine Lücke.

### Beispiel aus der Ausgabe mit 480 Fragen in 48 Themen

| Sprache | Verschiedene Werte | Nur in einem Thema | Davon nur einmal |
| --- | ---: | ---: | ---: |
| Deutsch | 405 | 257 | 252 |
| Englisch | 401 | 262 | 259 |

In beiden Sprachen verbindet die Gleichbehandlung N001 mit N262. Bei N262 treffen Menschen aus einem abgelegenen Tal erst am Abend zur Verteilung der Decken ein. Wie lange muss eine Chance offen bleiben, damit sie auch für die zuletzt Eintreffenden gilt?

## English

~~~sh
node erkunden.mjs search "trust" --en
node erkunden.mjs links N001 --en
node erkunden.mjs audit --en --json
~~~

Use `--en` for the English catalogue and prompts. Search results show matching words. Links point to other topics with the same value label. Audit highlights labels confined to one topic, including those used just once. Wording can change across translations, so the two languages may yield different links. The prompts invite reflection and do not assign moral scores.

## Ausgabe und Tests

Ohne weitere Optionen erscheinen bis zu fünf Treffer. Mit `--limit 12` lässt sich die Zahl ändern. Die Gesamtzahlen bleiben erhalten. Bei `bestand --json` enthält `results` alle Werte ohne themenübergreifende Verbindung, sofern kein Limit gesetzt wurde. `singletons` ist in `oneTopic` enthalten.

`--json` liefert ein Objekt mit sprachunabhängigen Feldnamen. Eine Anfrage ohne Worttreffer ergibt eine leere Trefferliste und eine Rückfrage. Suchtexte sind auf 2.000 Zeichen begrenzt. Das Modell berücksichtigt die ersten 48 verschiedenen Suchbegriffe nach der Wortverarbeitung. Aufruffehler schreiben eine Meldung nach stderr und liefern Status 2.

~~~sh
node erkunden.mjs quer N001 --json
node --test erkunden.test.mjs
~~~
