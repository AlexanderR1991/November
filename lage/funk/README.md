# Einsatzbeispiele · Voice recordings

Elf fiktive Meldungen je Sprache. Die [Texte](texte.json) stehen in der Reihenfolge Begrüßung, Hof, Drohne, Visier, Korrektur und sechs weitere Einsatzbeispiele. Der Dateiname verbindet Sprachcode und Textschlüssel. Ändert sich ein Satz, muss auch die zugehörige MP3 neu eingesprochen und abgehört werden.

November nennt im Visier zuerst das Fenster, dann das Alter der Sichtung. „Position unklar“ lässt offen, wo die Person jetzt ist. Die Funkmeldungen der Einsatzleitung klingen schmaler als Novembers Stimme. Alle Stimmen sind synthetisch. Die Szene enthält keine echten Funksprüche.

## Stimmen und Quellen · Voices and credits

- November · [ElevenLabs](https://elevenlabs.io/voice-design), Voice Design v4, Variante 1.3. Acht Meldungen auf Deutsch und acht auf Englisch stammen von derselben entworfenen Stimme. Für die Aufnahmen mit Eleven v4 wurden die Texte aus `texte.json` verwendet. Die Hörproben liegen im originalen MP3-Format mit 44,1 kHz und 128 kbit/s vor. Die eingebetteten C2PA-Herkunftsdaten bleiben erhalten.
- Funk auf Deutsch · [Piper, de_DE-kerstin-medium](https://huggingface.co/rhasspy/piper-voices/blob/0ca208afc2a2ee102b1e961e72e0a7e4907be3d0/de/de_DE/kerstin/medium/MODEL_CARD), piper-tts 1.9.2. Die Modellkarte nennt [OHF Voice](https://github.com/OHF-Voice/voice-datasets) (CC0) und das Basismodell mit der Stimme von Cori Samuel, Sprecherin 92. [Hi-Fi TTS](https://www.openslr.org/109/) von E. Bakhturina, V. Lavrukhin, B. Ginsburg und Y. Zhang, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- English radio · [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache 2.0), [ONNX v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), kokoro-onnx 0.6.1. The teammate uses `af_bella` and command uses `bf_emma`.

## Wiedergabe · Playback

Die Funksprüche `hof`, `drohne` und `korrektur` bleiben in beiden Sprachen eigenständige Aufnahmen mit schmalerem Klang (Stereo-MP3, 24 kHz, 96 kbit/s). Das [Bauprogramm](../bauen.mjs) bettet je Sprache neun Einsatzmeldungen in die zivile Startseite ein. Die Begrüßung (`gruss`) und die frühere Funkmeldung (`hof`) bleiben nur im Quellpaket. Bei 00:00 steht das Kamerabild für sich. Die [Wiedergabe](../stimme.js) benötigt weder ein Konto noch einen Sprachdienst.

All 22 clips are synthetic performances of fictional messages. November speaks both languages using the same ElevenLabs Voice Design v4 voice, rendered with Eleven v4. The six radio clips have a narrower frequency range. The page omits the greetings and former courtyard reports and plays the other 18 recordings without contacting ElevenLabs. Only the rendered MP3s are included. No model weights, training recordings or speech engine are distributed here. Playback starts on request. The optional device mode only lists voices reported as local for the page language.
