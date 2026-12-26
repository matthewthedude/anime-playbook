# The playbook

How a coding agent made a 2:19 anime out of text files, in the order it happened. Written for people who want to make one, and for the agent that will do the work.

- [The idea](#the-idea)
- [1. Script](#1-script)
- [2. Voices](#2-voices)
- [3. Storyboard](#3-storyboard)
- [4. Drawing](#4-drawing)
- [5. Movement](#5-movement)
- [6. Light and camera](#6-light-and-camera)
- [7. Music and sound](#7-music-and-sound)
- [8. Checking without eyes and ears](#8-checking-without-eyes-and-ears)
- [9. Speed](#9-speed)
- [What went wrong](#what-went-wrong)
- [Where the time and the money went](#where-the-time-and-the-money-went)
- [Make your own](#make-your-own)

## The idea

A film is a function. A frame number goes in, a picture comes out. Language models write functions well, so every part of this film is a function or a table: the script, the drawings, the movement, the score, the mix, the checks. The agent can read all of it, change one line and see what happened.

No video model and no picture generator touches a frame. GPT sketched the characters at the start, and those sketches worked like a model sheet in a studio: something to look at while drawing.

The person gave the idea and a handful of directions. In short:

- an anime about the history of AI with a crazy plot and simple explanations, Dario as the villain
- the agent picks the tools, the only thing that counts is how it looks
- no video model, no collage of generated pictures, draw it like real anime
- too many artifacts (about the first traced picture)
- the teeth are bad, look at how real anime does teeth

The last three changed the film the most, so say what is wrong as soon as you see it.

## 1. Script

`script.json` holds every line and the description of every voice.

- **Open on the strongest picture.** On X the first frame is also the thumbnail. Here it is the villain with glowing glasses, and he speaks after a third of a second.
- **One line, one shot.** 43 lines, about 320 words, 45 shots, about three seconds each. A line that gives no picture gets cut.
- **Explain with verbs.** A neuron "adds up clues, and votes". Training is "Let it guess. When it's wrong, nudge every wire. Then do it again." ChatGPT "guesses the next word". If the sentence is right, the drawing follows from it: knobs on wires, a sum on a display, a bar for every possible next word.
- **Plant something early.** In 1958 the machine learns to say "Left!". In 2026 it finally speaks and says "You're absolutely right!".
- **Check facts before drawing them.** Every claim got a source first, see [FACTS.md](FACTS.md). Real quotes carry a tag on screen.
- **Stay under 2:20**, the limit for videos on a free X account.

## 2. Voices

The voices come before the pictures because they are the clock of the film.

[VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) is an open model that runs on a Mac and can invent a voice from a description. The villain is this sentence: "A man in his forties, soft calm velvety baritone, polite and gentle but quietly menacing, elegant anime villain, unhurried." No recording of a real person went in.

1. `voice_cast.py` speaks a test text in several versions of each voice. Pick one per role.
2. `voice_takes.py` records two to four takes of every line in that voice.
3. `voice_check.py` listens for you: it writes down what it hears with Whisper, compares that with the script, and measures pitch, pauses and clipping. Takes with a wrong word are out.
4. `voice_edit.py` trims silence, shortens pauses over 0.3 s, plays the narrator 17% faster at the same pitch and brings all lines to one level.

The result is `assets/voice/voice.json`. For every line it says how long it is, how far the mouth is open in every frame, how wide it is, and when each word starts. The drawing code reads all of it.

**Trap:** Whisper put some words up to 0.9 s too early, always after a pause. Captions ran ahead of the voice and stamps landed before their word. The starts were measured again from the sound itself, see `word_times.py`.

## 3. Storyboard

`src/board.js` is a table: the shot, its line, the silence before and after.

```js
['dario', 'L01', { pre: .35, post: .24 }],
['twenty', 'L02', { pre: .05, post: .36 }],
```

A shot is as long as its line plus the silence. Record a line again and everything after it moves: pictures, captions, effects. Nobody types a time.

Inside a shot, things hang on words. `k.word('L36', 1)` is the time since the second word of that line began, so the gavel falls on "late" even if the take changes.

A shot without a drawing shows its name on a gray card. That way the whole film plays from the first hour on, and you see where it drags before anything is drawn.

## 4. Drawing

![One frame in five steps](docs/one-frame.jpg)

**Points.** A shape is a string of points on a 1920×1080 sheet. A plain point is smooth, a point with `!` is a corner. This is the villain's face:

```js
const FACE =
  '604,238 603,290 611,318 624,346 640,372 655,397 671,425 688,447! 700,454 714,453 738,444 768,424 ' +
  '802,404 826,390 836,376 843,350 852,320 858,250 840,210 810,176 776,146 722,132 680,146 648,166 622,198';
g.fill(K.skin, FACE);
g.clip(FACE, () => g.fill(K.sh, SHADE)); // the shadow stays inside the face
```

Curves between corners are centripetal Catmull-Rom splines. They go through every point and do not overshoot when points sit close together, so what you type is what you get.

**Where the points come from.** Put a measuring grid over the reference sketch, look at it, type what you see. The agent reads coordinates off a picture well enough for a first version. Then render, compare, move points, a few rounds per head.

**Ink.** A line is a filled shape, thick in the middle and sharp at both ends (`Ink.line`). Outlines are heavier on the lower right (`Ink.edge`). Lines of one width look like a diagram.

**Color.** One flat color per material, one shadow color with a hard edge, a highlight if it needs one. Gradients belong to light and sky.

**Poses.** `g.bend(f, draw)` sends every point through a function before it becomes a curve. A head turns by shifting points according to their depth. The lines stay clean because the points move, and the ink is drawn afterwards.

**Rigs.** A character is a function with a state: `{ eyes: 'glare', brow: -.3, tilt: .03, hand: 1 }`. Once the head exists it plays in every scene, and the work goes into new poses. Hands are a small library of their own (`hands.js`): fist, open palm, grip, pointing finger.

**Backgrounds** are painted once and kept in memory (`still`), so a moving frame costs a tenth of a second.

## 5. Movement

- **Characters on twos, camera on ones.** Characters get 12 new drawings a second, the camera and sparks move 24 times. `T2(t)` rounds time for a character. If everything moves 24 times a second, it looks like a phone app.
- **Mouths have three drawings:** closed, half, open. No shapes in between, each held for a sixth of a second at least, and never from closed to wide open in one step. Teeth are one clean white plate, and only the open mouth shows them. The loudness of the voice picks the drawing, and the balance between two frequency bands says whether the mouth is wide or round.
- **Hits need a moment before and a hold after.** A stamp starts at 2.6 times its size, lands in 0.13 s, shakes a little and stays. The sound comes on the frame where it lands.
- **Something always moves:** hair, rain, embers, a slow push of the camera. A picture that stands still for four seconds looks like a crash.
- **Cut on the sentence.** The last word ends, a tenth of a second passes, next shot.

## 6. Light and camera

Each character is drawn on a sheet of its own and lit before it goes onto the background (`cel` in `stage.js`).

- **Tint:** a gradient over the character in the color of the room, darker at the bottom. This is what puts him into the scene.
- **Rim light:** take the silhouette, move it a few pixels, cut it out of itself. What is left is a bright edge on the side of the lamp.
- **Bloom:** a small copy of the frame, multiplied by itself so that only bright parts survive, blurred and added on top.
- **Vignette and grain.** The grain changes on twos, like film that was shot that way.

## 7. Music and sound

**The score is a program on the timeline of the film.** `music.py` has one section per scene. Notes are text:

```python
turn = mel('Eb3:.25 G3:.25 | E3:.25 C#3:.25 E3:.25 G3:.25 | F3:.25! E3:.25 C#3:.25 D3:.85!', 1.5)
```

A beat can be tied to a cut or a word, so hits land within 20 ms of the picture. Themes come back: organ and choir for the villain, a shop jingle for the twenty dollars and for the last line, slow funk for the man who sells to all sides.

**Instruments:** half are a small synthesizer in `synth.py`, half the General MIDI set built into macOS. Each one is measured first and brought to the same loudness, so the score can be balanced in decibels without hearing it.

**Effects:** 76 of them in `sfx.py`. Most are noise through a moving filter plus a few resonances. A shot lists its effects next to its drawing, and they move with it.

**Mix:** `mix.py` keeps the voice 9.5 LU above the music and dips the music most between 950 and 4,600 Hz, where words live. The result is −14 LUFS with peaks under −1 dB.

**Trap:** the AAC encoder inside ffmpeg turned a peak of −1.25 dB into +1.6 dB. Measure the finished file, not the mix. Apple's encoder (`aac_at`) left the peaks alone.

## 8. Checking without eyes and ears

The agent cannot watch a video and cannot hear. It can look at pictures and it can measure.

- **After every drawing:** one frame at full size. Look at hands, eyes and mouth.
- **After every scene:** a contact sheet with four to eight frames per shot.
- **After every build:** `check.py`. It finds single frames that pop, stretches where nothing moves, uncovered strips at the border, black first frames, wrong loudness, and it writes sheets with a frame every half second and with the first, second and last frame of every shot.
- **After every fix:** `same.py` compares the film with the version before. Only the shot you touched may differ.

What it cannot judge is whether a joke lands and whether the music is good. That is the job of the person: watch it, listen, say what is wrong.

## 9. Speed

Many small rounds make the film better, so a round has to be short.

- Every shot is rendered by its own process, eight or nine at a time.
- Finished shots are kept under a name made from their code, their voice and their length. Change one shot and only that one is drawn again.
- The whole film takes 90 seconds, a fix in one shot a few seconds.
- Look at single frames first. Render video when the frames are right.

## What went wrong

| What | What helped |
| --- | --- |
| Tracing pictures into shapes automatically: specks, broken lines, ragged edges. Eleven minutes lost. | Thrown away. Every shape was typed from then on. |
| The first mouth was one shape, stretched by the volume of the voice, with wavy teeth. Faces looked like rubber. | Three drawings with nothing in between. One plate of teeth, only in the open mouth. |
| Embers drifted over the villain's face and looked like stains. | Particles stay behind the character or off the face. |
| Captions ran ahead of the voice. | Word starts measured from the sound. |
| One shot began with a single black frame. | `check.py` looks at the first frame of every shot now. |
| Ten scientists stood still for four seconds. | A slow push of the camera and drifting leaves. |
| Peaks above zero after encoding. | Another encoder, and measuring the finished file. |
| Light edges along the border of the frame, where the silhouette was cut off. | Rim light skips the border. |

## Where the time and the money went

Two hours and 40 minutes, not counting the minutes when the agent waited for an answer.

| Minutes | |
| --- | --- |
| 0–12 | research: the facts, a clip to learn the style from, how long the film may be |
| 5–18 | reference sketches, several at a time |
| 17–25 | script |
| 30–36 | casting the voices, the recording ran on beside other work |
| 36–47 | tracing, thrown away |
| 47–60 | the pen, the villain, camera and light |
| 60–79 | two finished shots, the other main characters, mouths, hands |
| 79–142 | the other 43 shots, scene by scene. A second agent wrote the music and the effects meanwhile |
| 143–158 | the whole film from the start, word times, fixes |
| 158–166 | final render and checks |

At API prices this is about $65: $25 for 1.2 million tokens written, $25 for storing the context, $13 for reading it again and again, and a few dollars for summaries when the context was full. The reference sketches are not in this number, they came with a ChatGPT plan.

## Make your own

You need a coding agent that can look at pictures. For the voices you need a Mac with Apple silicon or another way to get recordings.

**Start** with one sentence about the film, its length and its villain. Ask for the script first. This is the cheapest moment to change your mind.

**Voices.** Put the models into a folder (2.3 GB):

```bash
pip install mlx-audio huggingface_hub && pip install -r requirements.txt
hf download mlx-community/VoxCPM2-4bit --local-dir voices/voxcpm2
hf download mlx-community/whisper-base.en-asr-fp16 --local-dir voices/whisper
python3 tools/voice_cast.py voices N,D 1,2,3          # three versions of two roles
python3 tools/voice_takes.py voices N=1,D=2 1,2,3     # three takes of their lines
python3 tools/voice_check.py voices takes             # what Whisper heard, pitch, pauses
python3 tools/voice_edit.py voices                    # after you set PICK to the best takes
```

Recordings from anywhere else work too. `voice.json` needs this for every line:

```json
"L01": { "who": "D", "dur": 3.23, "o": [0, 0.4], "w": [0, 0.1], "words": [["This", 0, 0.5]], "sub": "caption|second row" }
```

`o` is how far the mouth is open in each frame (0 to 1), `w` how wide it is (−1 to 1).

**Storyboard.** Empty `src/board.js` and `src/shots/`, then write your table. Build at once: the gray cards show whether the rhythm works.

**Draw** the main character first and finish it completely, with eyes, mouths and one hand. It is in most of the shots, and what you learn on it goes into every other character. Then scene by scene, with a contact sheet after each.

**Sound.** The structure of `music.py` stays, the sections are yours. A finished track works as well, save it as `assets/audio/music.wav`.

**Check, watch, fix**, until the person has nothing left to say.
