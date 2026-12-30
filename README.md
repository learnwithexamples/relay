# Relay · hands-on electronics projects you fully understand

A site for a kid of about 10–13. Pick a project, learn everything it needs in a shared step-by-step tutorial, then build it and understand every part and every line of its program.

Open index.html in any recent browser. Everything runs locally. No account, build step, external library, server or microphone permission is required. Shopping and reference links need internet access. Progress (solved questions, homework ticks, completed lessons) is saved in the browser on that device only.

## Projects

| Project | What it is | Folder |
| --- | --- | --- |
| Walkie-talkie | Two ESP32 handsets that send voice by ESP-NOW radio, no router | projects/walkie-talkie/ |
| FM/AM radio | A broadcast receiver: ESP32 + Si4732 radio chip + OLED screen + buttons + amplifier | projects/fm-radio/ |

Each project has its own pages: how it works, parts and tools, a tour of its sketch, wiring, upload, testing and experiments. Its firmware and wiring diagram sit in its folder. Each project also lists which tutorial lessons it needs.

## The shared tutorial (learn/)

Each lesson has explanations, diagrams, at least one interactive experiment, worked examples, self-checking practice questions with hints, notebook homework with an answer key, and a list of new words. Each unit ends with a checkpoint.

| Unit | Topic |
| --- | --- |
| 1 | Electricity: charge, circuits, voltage, current, Ohm's law, series and parallel, power, capacitors, schematics, measuring |
| 2 | The parts inside: buttons and pull-ups, electromagnets, transistors, the ESP32, amplifiers |
| 3 | Sound: waves, pitch and loudness, the shape of a voice, microphones, speakers |
| 4 | Sound as numbers: binary, bytes, sampling, quantization, I²S, data rate |
| 5 | Radio: electromagnetic waves, wavelength, antennas, modulation, channels, range, packets, taking turns |
| 6 | The program: enough C++ to read a real sketch, including libraries and objects |
| 7 | Receivers: broadcast bands, resonance, demodulation, receiver chips, I²C, analog audio |
| 8 | Workshop skills: soldering and safety |

## Files

```
index.html               home page: project cards and the tutorial
learn/index.html         the tutorial map
learn/*.html             one file per tutorial lesson
projects/<id>/index.html a project's home page
projects/<id>/*.html     the project's own pages, plus its firmware and wiring.svg
glossary.html            every new word (generated, see below)
assets/course.js         the site map: tutorial units, projects, their pages and what each project needs
assets/site.js           menus, question checking, hints, homework ticks, progress
assets/site.css          all styling
tools/check.py           structure check: missing pages, questions without answers, broken links, duplicate ids
tools/browser-test.mjs   loads every page in headless Chrome, pokes every control and answers every question
tools/glossary.py        rebuilds glossary.html from the "New words" list in each lesson
```

## Adding things

**A tutorial lesson:** copy learn/e05-ohms-law.html as a starting point (it shows every building block), then add one line for it to a unit in assets/course.js. The `id` there must match `data-lesson` on the page's `<body>`.

**A project:**
1. Make a folder projects/<id>/ and copy a project's index.html into it. Change the text and the `data-project`, `data-path`, `data-map` and `data-continue` values to the new id.
2. Write its pages in the same folder. Use `../../assets/` for the shared files and `../../learn/<file>` to link tutorial lessons. Use `<div class="relay" data-project="<id>">` for "in your project" boxes (add a matching label in assets/site.css).
3. Add an entry to `projects` in assets/course.js with its pages and `needs` (the tutorial units, or `only` some lessons of a unit, that it relies on). If it needs knowledge the tutorial lacks, add tutorial lessons for it rather than teaching it only inside the project.

Then run:

```
python3 tools/check.py
python3 tools/glossary.py
node tools/browser-test.mjs
```

Question types (see assets/site.js): multiple choice (`<ul class="choices">` with one `data-ok`), number (`data-answer`, optional `data-unit` and `data-tol`), and word (`data-text="a|b"`).

## Free GitHub Pages hosting

1. Push this folder to a public GitHub repository. A public repository makes the site and all its source files visible to everyone.
2. Open Settings → Pages. Under Build and deployment select Deploy from a branch. Pick main and /(root), then Save.
3. Check Actions for the Pages deployment. After it completes, use Visit site in Settings → Pages. The URL usually looks like https://YOUR-USERNAME.github.io/relay/.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Project status

- Walkie-talkie: the sketch compiled for ESP32 Dev Module with Arduino-ESP32 2.0.17. Physical assembly, audio, range and power bank behavior have not been tested. Broadcast voice is unencrypted.
- FM/AM radio: designed on paper. The sketch (projects/fm-radio/Tuner/Tuner.ino, using the PU2CLR SI4735 and Adafruit SSD1306 libraries) has not been compiled yet, and the hardware has not been tested.
- The simulations in the lessons are simplified models. Prices are a snapshot, not live quotes.
