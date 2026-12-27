# Relay · build a walkie-talkie and understand every part of it

A complete beginner course for a kid of about 10–13. It starts from "what is electric charge?" and ends with two working ESP32 walkie-talkies and the ability to explain every part and every line of the program.

Open index.html in any recent browser. Everything runs locally. No account, build step, external library, server or microphone permission is required. Shopping and reference links need internet access. Progress (solved questions, homework ticks, completed lessons) is saved in the browser on that device only.

## How the course is organized

55 lessons in 8 groups. Each lesson has explanations, diagrams, at least one interactive experiment, worked examples, self-checking practice questions with hints, notebook homework with an answer key, and a list of new words. Each unit ends with a checkpoint.

| Unit | Topic |
| --- | --- |
| Start | The big picture: follow your voice through the whole system |
| 1 | Electricity: charge, circuits, voltage, current, Ohm's law, series and parallel, power, capacitors, schematics, measuring |
| 2 | The parts inside: buttons and pull-ups, electromagnets, transistors, the ESP32, amplifiers |
| 3 | Sound: waves, pitch and loudness, the shape of a voice, microphones, speakers |
| 4 | Sound as numbers: binary, bytes, sampling, quantization, I²S, data rate |
| 5 | Radio: electromagnetic waves, wavelength, antennas, modulation, channels, range, packets, taking turns |
| 6 | The program: enough C++ to read the sketch, then a line-by-line tour of it |
| 7 | Build it: parts, soldering, wiring, upload, testing, range experiments |

## Files

```
index.html          home page and course map
glossary.html       every new word (generated, see below)
files.html          downloads
learn/*.html        one file per lesson
assets/course.js    the list of units and lessons (menus, numbering and progress all come from this)
assets/site.js      menus, question checking, hints, homework ticks, progress
assets/site.css     all styling
tools/check.py      checks every lesson for broken links, questions without answers, and so on
tools/glossary.py   rebuilds glossary.html from the "New words" list in each lesson
Relay/Relay.ino     the firmware (same sketch on both radios); Firmware.zip is the same sketch zipped
wiring.svg          wiring diagram
Build.pdf, Science.pdf   short printable summaries from the first version of the site
```

## Adding or editing a lesson

1. Copy learn/e05-ohms-law.html as a starting point. It shows every building block: goals, worked examples, an interactive lab, the three kinds of question, homework and key ideas.
2. Add one line for it in assets/course.js. The `id` there must match `data-lesson` on the page's `<body>`.
3. Run `python3 tools/check.py`, then `python3 tools/glossary.py`.

Question types (see assets/site.js): multiple choice (`<ul class="choices">` with one `data-ok`), number (`data-answer`, optional `data-unit` and `data-tol`), and word (`data-text="a|b"`).

## Free GitHub Pages hosting

1. Push this folder to a public GitHub repository. A public repository makes the site and all its source files visible to everyone.
2. Open Settings → Pages. Under Build and deployment select Deploy from a branch. Pick main and /(root), then Save.
3. Check Actions for the Pages deployment. After it completes, use Visit site in Settings → Pages. The URL usually looks like https://YOUR-USERNAME.github.io/relay/.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Project status

The sketch compiled for ESP32 Dev Module with Arduino-ESP32 2.0.17. Physical assembly, audio, range and power bank behavior have not been tested. Broadcast voice is unencrypted. The simulations in the lessons are simplified models. Prices are a snapshot, not live quotes.
