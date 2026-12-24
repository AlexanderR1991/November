# Eine Stimme im Einsatz · One voice on scene

Die Startseite spielt in jeder Sprache neun fiktive Meldungen. In der Hofansicht bleibt es still. November nennt die Einsatzleitung als Quelle, wenn sie die erste Zuordnung und später deren Rücknahme weitergibt. Im Visier spricht sie aus der eigenen Perspektive. Die acht Sekunden beziehen sich auf die Aufnahme der Hand. Der spätere Blick der Drohne auf die Fensterecke macht die Sichtung nicht jünger.

In den sechs weiteren Szenen hört November auf das, was die Einsatzkraft gerade beschäftigt. Beim Hotelbrand geht es um Menschen, die auf keiner Gästeliste stehen. Im Rettungswagen ist der Zeitpunkt der Beobachtung bekannt, der Beginn der Veränderung bleibt offen. Bei der Bergrettung bewegt sich ein Telefon. Wo der Mensch ist, bleibt zu klären.

## Stimme und Wiedergabe · Voice and playback

Alle 18 Hörproben verwenden dieselbe synthetische Stimme November aus [ElevenLabs Voice Design](https://elevenlabs.io/voice-design), Variante 1.3, mit Eleven v4. Die originalen MP3s enthalten die Herkunftsdaten von ElevenLabs. Keine echten Einsätze oder Funksprüche. Die [Wortlaute](texte.json) stehen pro Schlüssel in Deutsch und Englisch. Ändert sich ein Satz, muss die zugehörige Datei `<Sprache>-<Schlüssel>.mp3` neu eingesprochen und abgehört werden.

Das [Bauprogramm](../bauen.mjs) bettet die Aufnahmen in die Startseite ein. Die [Wiedergabe](../stimme.js) beginnt erst auf Wunsch. Der Szenenwechsel stoppt die bisherige Meldung sofort. Eine ausdrücklich gewählte lokale Gerätestimme kann anders klingen.

November speaks all nine lines in both languages, including the two updates attributed to command. All 18 recordings are fictional and use the same designed voice. Playback is local and starts on request. The page never contacts ElevenLabs. Only rendered recordings are included. No model weights, training material or speech engine are distributed.

## Archiv im Quellpaket · Source archive only

Die frühere Begrüßung (`gruss`, November) und die Hofmeldung (`hof`) bleiben ausschließlich im Quellpaket. Neither the old greeting nor the courtyard report is embedded in the page.

- Hofmeldung auf Deutsch · [Piper, de_DE-kerstin-medium](https://huggingface.co/rhasspy/piper-voices/blob/0ca208afc2a2ee102b1e961e72e0a7e4907be3d0/de/de_DE/kerstin/medium/MODEL_CARD), piper-tts 1.9.2. Die Modellkarte nennt [OHF Voice](https://github.com/OHF-Voice/voice-datasets) (CC0) und das Basismodell mit der Stimme von Cori Samuel, Sprecherin 92. [Hi-Fi TTS](https://www.openslr.org/109/) von E. Bakhturina, V. Lavrukhin, B. Ginsburg und Y. Zhang, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- English courtyard report · [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache 2.0), [ONNX v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), kokoro-onnx 0.6.1. The former courtyard report uses `af_bella`.
