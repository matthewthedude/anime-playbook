# Working in this repository

This is an animated film made of code, and the method for making another one. Read `PLAYBOOK.md` before you change or make anything. The person directs, you write, draw, animate, score and check.

## Commands

```bash
npm install                                               # once
node src/render.js info                                   # shots with their times and lines
node src/render.js png out/look.png 4 dario@0.5 dario@50% hinton@1.2    # look at single frames
python3 tools/build.py out/film.mp4                       # the film, only changed shots are rendered
python3 tools/check.py out/film.mp4                       # measures, contact sheets in out/check
python3 tools/same.py out/old.mp4 out/film.mp4            # what changed between two versions
```

Sound and checks need `pip install -r requirements.txt`. The voice tools need Apple silicon, `mlx-audio` and two models, see the playbook. `tools/music.py` needs macOS.

## Rules

- Draw by hand: typed points in `src/cast`, ink with `g.line`, flat color with `g.fill`, one hard shadow. No tracing of pictures, no pictures in the frame.
- Movement and lengths follow the voices: use `k.word(line, n)` and `k.lip(line)`, never a typed time for something that belongs to a word.
- Look at every new drawing at full size before you go on, hands, eyes and mouths first. Then a contact sheet of the scene.
- After every build run `tools/check.py` and look at the sheets. You cannot hear the sound, so say that and ask the person to listen.
- Facts about real people need a source in `FACTS.md`. Quotes that are real get a tag on screen. Voices are invented from descriptions, never cloned from a real person.
