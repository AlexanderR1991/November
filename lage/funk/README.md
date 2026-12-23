# November im Ohr · Voice recordings

Elf fiktive Meldungen je Sprache. Die [Texte](texte.json) stehen in der Reihenfolge Begrüßung, Hof, Drohne, Visier, Korrektur und sechs weitere Einsatzbeispiele. Der Dateiname verbindet Sprachcode und Textschlüssel. Ändert sich ein Satz, muss auch die zugehörige MP3 neu eingesprochen und abgehört werden.

November nennt im Visier zuerst das Fenster, dann das Alter der Sichtung. „Position unklar“ lässt offen, wo die Person jetzt ist. Die Meldungen der Kameradin und der Einsatzleitung klingen schmaler als Novembers Stimme. Alle drei Rollen sind synthetisch. Die Szene enthält keine echten Funksprüche.

## Stimmen und Quellen · Voices and credits

- Deutsch · [Piper, de_DE-kerstin-medium](https://huggingface.co/rhasspy/piper-voices/blob/0ca208afc2a2ee102b1e961e72e0a7e4907be3d0/de/de_DE/kerstin/medium/MODEL_CARD), piper-tts 1.9.2. Die Modellkarte nennt [OHF Voice](https://github.com/OHF-Voice/voice-datasets) (CC0) und das Basismodell mit der Stimme von Cori Samuel, Sprecherin 92. [Hi-Fi TTS](https://www.openslr.org/109/) von E. Bakhturina, V. Lavrukhin, B. Ginsburg und Y. Zhang, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- English · [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache 2.0), [ONNX v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), kokoro-onnx 0.6.1. November uses `af_heart`, the teammate uses `af_bella` and command uses `bf_emma`.

## Wiedergabe · Playback

Die Mischung setzt pro Satz kurze Pausen, passt Tonhöhe und Pegel an und legt einen leisen, leicht versetzten Klang unter Novembers Stimme. Der Funk der anderen Rollen ist auf etwa 240 bis 4.700 Hz begrenzt. Ausgabe als Stereo-MP3 mit 24 kHz und 96 kbit/s. Das [Bauprogramm](../bauen.mjs) bettet die Aufnahmen in die zivile Startseite ein. Die [Wiedergabe](../stimme.js) benötigt weder ein Konto noch einen Sprachdienst.

All 22 clips are synthetic performances of fictional messages. The mix adjusts pacing, pitch, dynamics and stereo width. Radio voices have a narrower frequency range. Only the rendered MP3s are included. No model weights, training recordings or speech engine are distributed here. Playback starts on request. The optional device mode only lists voices reported as local for the page language.
