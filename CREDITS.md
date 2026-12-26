# Credits

Directed by [Matthew Abides](https://x.com/matthewabides). Written, drawn, animated, scored and mixed by Claude Opus 5.6 (Anthropic), working in Claude Code.

## Voices

Spoken by [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) from OpenBMB (Apache 2.0), an open model, run with [mlx-audio](https://github.com/Neywa-Labs/mlx-audio). Each voice was made from a written description in `script.json`. No recording of a real person was used. [Whisper](https://github.com/openai/whisper) base.en (MIT) checked the words.

## Reference sketches

GPT drew sketches of the characters and some scenes before the drawing started. Claude looked at them like at a model sheet. None of them is in the film or in this repository.

## Music and effects

The score is original and written in code (`tools/music.py`). Part of the instruments are played by the General MIDI sound set built into macOS, the rest by `tools/synth.py`.

The effects are synthesized in code (`tools/sfx.py`). In the finished soundtrack seven of them, `boom`, `button`, `pop`, `slam`, `sparkle`, `typing` and `whoosh_big`, also contain a recording from [Pixabay](https://pixabay.com/sound-effects/) ([license](https://pixabay.com/service/license-summary/)). The recordings are not in this repository, and every effect works without them.

## Programs

[@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) (MIT) with [Skia](https://skia.org), [FFmpeg](https://ffmpeg.org), [NumPy](https://numpy.org), [SciPy](https://scipy.org), [Pillow](https://python-pillow.org). None of them is included here.

## Typefaces

Lettering uses typefaces of macOS: Times New Roman, Trebuchet MS, Impact, Marker Felt, Futura, American Typewriter, Chalkduster, Menlo, Hiragino Sans. No typeface is included.
