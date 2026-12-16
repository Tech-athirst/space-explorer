# Space Explorer audio

All files below are local Ogg Opus assets in `public/audio/`.

| Asset | Creator and source | Rights |
| --- | --- | --- |
| music/menu.ogg | Space Explorer project, original synthesized keys and brushed rhythm | Original project music, no external samples |
| music/class.ogg | Space Explorer project, original study instrumental | Original project music, no external samples |
| music/story.ogg | Space Explorer project, original sustained chords | Original project music, no external samples |
| music/academy.ogg | Space Explorer project, original ambient score | Original project music, no external samples |
| music/lab.ogg | Space Explorer project, original soft pulse and pads | Original project music, no external samples |
| sound-effects/success.ogg | Space Explorer project, original resolving chord | Original project cue, no external samples |
| Switch, wire, scan and warning effects | Space Explorer project, filtered noise in src/audio/effects.ts | Original procedural sound, no external samples |
| narration/opening/voice0.ogg through narration/opening/voice4.ogg | Kai, offline Piper synthesis, speaker 7 | Project script and synthetic output. Model and corpus credits below |
| dialogues/kai-*.ogg, dialogues/mira-*.ogg, dialogues/vega-answer.ogg | Offline Piper dialogue for Kai (speaker 7), Mira (speaker 0) and Professor Vega (speaker 3) | Original classroom exchanges and reactions. Same model and corpus credits below |
| dialogues/vega-{analog,control,digital,network}-*.ogg | Professor Vega, offline Piper synthesis, speaker 3 | Twenty chapter explanations from src/subjects/lectures.ts. Same model and corpus credits below |
| dialogues/analog-*.ogg | Nia (speaker 1) and Sol (speaker 2), offline Piper synthesis | Original observatory dialogue. Same model and corpus credits below |
| dialogues/control-*.ogg | Tess (speaker 4) and Pip (speaker 5), offline Piper synthesis | Original rover dialogue. Same model and corpus credits below |
| narration/lectures/*-scene.ogg, *-theory.ogg, *-objective.ogg, *-parts.ogg, *-hint1.ogg, *-hint2.ogg and *-why.ogg for each lab | Professor Vega, offline Piper synthesis, speaker 3 | Project lesson scripts and synthetic output. Same model and corpus credits below |
| narration/lectures/logic.ogg, arithmetic.ogg, example.ogg, wire.ogg, gates.ogg and farewell.ogg | Professor Vega, offline Piper synthesis, speaker 3 | Project overview, example, instructions and graduation scripts. Same model and corpus credits below |
| narration/opening/voice5.ogg and narration/opening/voice6.ogg | Professor Vega, offline Piper synthesis, speaker 3 | Project script and synthetic output. Model and corpus credits below |

Narration uses Michael Hansen / Rhasspy’s [LibriTTS high Piper model](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/libritts/high/MODEL_CARD) from the MIT-labelled Piper voices repository. Training corpus [LibriTTS](https://www.openslr.org/60/) by Heiga Zen et al., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lines were synthesized, normalized, grouped by scene and encoded offline. No voice model, training recordings or third-party songs ship with the application. The model and dataset licences describe those inputs. No separate public-domain dedication is claimed for the resulting game audio.

## Chapter illustrations

The nine original Space Explorer covers in `public/artforms/chapter-covers/` were generated with OpenAI image generation for the subject maps and encoded locally as WebP.

The 16 subject prologue lines, nine opening questions and 192 mission lines in `public/audio/dialogues/` use the same offline LibriTTS Piper model and corpus credits above. Cast and speaker assignments are in `src/subjects/prologues.ts`. These synthetic performances use original project scripts.
