# anime-playbook

**The history of AI as a 2-minute anime. Claude Opus 5.6 wrote it, drew it and animated it in code, with the CEO of the company that makes Claude as the villain. No video model.**

![Dario pushes up his glasses, Hinton walks through the snow, Jensen opens a jacket full of GPUs, Elon asks for control](docs/preview.gif)

**[The playbook](PLAYBOOK.md)**: every step, what each one is good for, what went wrong · **[The facts](FACTS.md)** behind the jokes · Made by [Matthew Abides](https://x.com/matthewabides)

| | | |
| --- | --- | --- |
| ![](docs/stills/02-title.jpg) | ![](docs/stills/03-hinton.jpg) | ![](docs/stills/04-training.jpg) |
| ![](docs/stills/05-jensen.jpg) | ![](docs/stills/06-attention.jpg) | ![](docs/stills/07-demand.jpg) |
| ![](docs/stills/08-attack.jpg) | ![](docs/stills/10-hands.jpg) | ![](docs/stills/12-speaks.jpg) |

## How one frame is made

![The same frame in five steps: points, ink, color, light, camera](docs/one-frame.jpg)

There are no picture files in the source. Every shape is a list of points that Claude typed, 17,500 points in 2,500 shapes. The code turns them into ink lines and flat colors, bends them when a head turns, puts light on them and films the result. `node tools/steps.js out.jpg jensen@1.6` makes this picture for any moment of the film.

## In numbers

| | |
| --- | --- |
| The film | 2:19, 45 shots, 3,337 frames, 1920×1080, 24 fps |
| Time | 2 hours 40 minutes of work, from the first message to the finished file |
| Cost | about $65 at API prices, 1.2 million tokens written |
| Voices | 9 invented voices, 43 lines, [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) running on a Mac |
| Music and sound | an original score and 76 effects in code, seven of them with a recording mixed in |
| Rendering | 90 seconds on an M4 Pro, 1 second if nothing changed |

## Run it yourself

You need [Node](https://nodejs.org) 18, [ffmpeg](https://ffmpeg.org) and Python 3.9 or newer.

```bash
git clone https://github.com/matthewthedude/anime-playbook
cd anime-playbook
npm install
npm run frame   # one frame in a second: out/frame.png
npm run film    # the whole film: out/film.mp4
```

The film is 142 MB, too big for a git repository, so you build it. Built and tested on macOS. The lettering uses typefaces that come with it, other systems replace them and the titles look different.

## Make your own

Open the folder in [Claude Code](https://claude.com/claude-code) and say what the film is about:

```
Read PLAYBOOK.md. Make a 60 second anime about how my startup died.
Write the script first and show it to me.
```

[CLAUDE.md](CLAUDE.md) tells the agent where to start and which tools check its work.

## What is where

| | |
| --- | --- |
| `script.json` | every line of the film and the description of every voice |
| `src/board.js` | the storyboard: order of shots, their lines, silence before and after |
| `src/shots/` | the 45 shots, `s1.js` to `s9.js` |
| `src/cast/` | the characters and props |
| `src/ink.js` | the pen: points become curves, lines, shapes |
| `src/stage.js` | layers, light, film grain, lettering, camera |
| `src/film.js`, `src/render.js` | timing, captions, mouths, output |
| `tools/build.py` | renders the shots in parallel and keeps the finished ones |
| `tools/check.py`, `tools/same.py` | look for mistakes, compare two versions |
| `tools/music.py`, `band.py`, `synth.py`, `sfx.py`, `mix.py` | score, orchestra, instruments, effects, mix |
| `tools/voice_*.py`, `word_times.py` | casting, recording, choosing and cutting the voices |

## Satire

This is a parody of public figures. They never said these lines, except where the screen says "actual quote". The voices were made from written descriptions, nobody's voice was cloned. The film has no connection to Anthropic, except that Claude made it.

## License

Code: [MIT](LICENSE). Script, drawings, music and voices: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), credit "Matthew Abides, made with Claude". What comes from others is in [CREDITS.md](CREDITS.md).
