// The site map. Every page reads this to build its menus, numbering,
// previous/next links and progress ticks.
//
// tutorial.units  -> shared lessons, files live in learn/
// projects        -> hands-on projects, files live in projects/<id>/
//
// To add a tutorial lesson: create learn/<file>, add one line to a unit.
// To add a project: create projects/<id>/index.html (copy an existing one),
// add an entry to `projects` with its pages and the tutorial units it `needs`.
window.COURSE = { tutorial: { units: [
{ id:'electricity', short:'Electricity', title:'Unit 1 · Electricity', blurb:'Charge, circuits, voltage, current, resistance, power and capacitors. Everything else stands on this.', lessons:[
  {id:'e1', file:'e01-charge.html', title:'Charge: the stuff that moves', min:20},
  {id:'e2', file:'e02-circuits.html', title:'The loop: batteries, wires and switches', min:20},
  {id:'e3', file:'e03-voltage.html', title:'Voltage: the push', min:20},
  {id:'e4', file:'e04-current.html', title:'Current: the flow', min:20},
  {id:'e5', file:'e05-ohms-law.html', title:'Resistance and Ohm’s law', min:30},
  {id:'e6', file:'e06-series-parallel.html', title:'Series, parallel and voltage dividers', min:30},
  {id:'e7', file:'e07-power-energy.html', title:'Power, energy and battery life', min:25},
  {id:'e8', file:'e08-capacitors.html', title:'Capacitors: tiny charge buckets', min:25},
  {id:'e9', file:'e09-schematics.html', title:'Reading schematics: symbols, rails and ground', min:25},
  {id:'e10', file:'e10-measuring-safety.html', title:'Measuring with a multimeter, and staying safe', min:20},
  {id:'e11', file:'e11-checkpoint.html', title:'Checkpoint: electricity', min:30}
]},
{ id:'parts', short:'Parts', title:'Unit 2 · The parts inside', blurb:'Buttons, magnets, transistors, chips and amplifiers: the building blocks on your boards.', lessons:[
  {id:'p1', file:'p01-buttons-pullups.html', title:'Buttons, HIGH and LOW, and pull-up resistors', min:25},
  {id:'p2', file:'p02-electromagnets.html', title:'Magnets and electromagnets', min:25},
  {id:'p3', file:'p03-transistors.html', title:'Semiconductors: diodes and transistors', min:25},
  {id:'p4', file:'p04-chips-esp32.html', title:'Chips and the ESP32 microcontroller', min:25},
  {id:'p5', file:'p05-amplifiers.html', title:'Amplifiers: making a signal stronger', min:25},
  {id:'p6', file:'p06-checkpoint.html', title:'Checkpoint: the parts inside', min:25}
]},
{ id:'sound', short:'Sound', title:'Unit 3 · Sound', blurb:'What your voice really is, and how a microphone and speaker change it to electricity and back.', lessons:[
  {id:'s1', file:'s01-what-is-sound.html', title:'What is sound?', min:20},
  {id:'s2', file:'s02-pitch-loudness.html', title:'Pitch and loudness: frequency and amplitude', min:25},
  {id:'s3', file:'s03-voice-shape.html', title:'The shape of a voice: mixing waves', min:25},
  {id:'s4', file:'s04-microphones.html', title:'Microphones: sound into electricity', min:20},
  {id:'s5', file:'s05-speakers.html', title:'Speakers: electricity into sound', min:20},
  {id:'s6', file:'s06-checkpoint.html', title:'Checkpoint: sound', min:25}
]},
{ id:'digital', short:'Digital', title:'Unit 4 · Sound as numbers', blurb:'Bits, bytes, binary, sampling and how numbers travel down a wire.', lessons:[
  {id:'d1', file:'d01-bits-binary.html', title:'Bits and counting in binary', min:25},
  {id:'d2', file:'d02-bytes-numbers.html', title:'Bytes, big numbers and negative numbers', min:25},
  {id:'d3', file:'d03-sampling.html', title:'Sampling: freezing sound 16,000 times a second', min:25},
  {id:'d4', file:'d04-quantization.html', title:'Quantization: rounding to levels', min:25},
  {id:'d5', file:'d05-clocks-i2s.html', title:'Bits on a wire: clocks, data and I²S', min:25},
  {id:'d6', file:'d06-data-rate.html', title:'Data rate: how many bits per second?', min:25},
  {id:'d7', file:'d07-checkpoint.html', title:'Checkpoint: sound as numbers', min:25}
]},
{ id:'radio', short:'Radio', title:'Unit 5 · Radio', blurb:'Invisible waves, antennas, modulation, channels, range and packets.', lessons:[
  {id:'r1', file:'r01-invisible-waves.html', title:'Invisible waves: the electromagnetic family', min:20},
  {id:'r2', file:'r02-frequency-wavelength.html', title:'Frequency, wavelength and the speed of light', min:25},
  {id:'r3', file:'r03-antennas.html', title:'Antennas: launching and catching waves', min:20},
  {id:'r4', file:'r04-modulation.html', title:'Modulation: writing a message on a wave', min:25},
  {id:'r5', file:'r05-channels.html', title:'Channels: sharing the air', min:20},
  {id:'r6', file:'r06-range.html', title:'Range: distance, walls and reflections', min:25},
  {id:'r7', file:'r07-packets-espnow.html', title:'Packets, addresses and ESP-NOW', min:25},
  {id:'r8', file:'r08-taking-turns.html', title:'Taking turns, delay and privacy', min:20},
  {id:'r9', file:'r09-checkpoint.html', title:'Checkpoint: radio', min:25}
]},
{ id:'code', short:'Code', title:'Unit 6 · The program', blurb:'Enough C++ to read a real sketch: variables, decisions, loops, functions and libraries.', lessons:[
  {id:'c1', file:'c01-what-is-a-program.html', title:'What is a program? setup() and loop()', min:20},
  {id:'c2', file:'c02-variables.html', title:'Variables, types and constants', min:25},
  {id:'c3', file:'c03-decisions-loops.html', title:'Decisions and loops: if and for', min:25},
  {id:'c4', file:'c04-functions-arrays.html', title:'Functions, arrays and structs', min:25},
  {id:'c5', file:'c05-libraries-objects.html', title:'Libraries and objects: using code other people wrote', min:40},
  {id:'c6', file:'c06-checkpoint.html', title:'Checkpoint: the program', min:25}
]},
{ id:'receivers', short:'Receivers', title:'Unit 7 · Receivers: tuning in to AM and FM', blurb:'Broadcast bands, tuned circuits, getting the sound back out of a radio wave, radio chips, the I²C bus and analog audio.', lessons:[
  {id:'t1', file:'t01-broadcast-bands.html', title:'Broadcast radio: the AM and FM bands', min:25},
  {id:'t2', file:'t02-inductors-resonance.html', title:'Inductors and resonance: how a radio picks one station', min:30},
  {id:'t3', file:'t03-demodulation.html', title:'Demodulation: getting the sound back out', min:25},
  {id:'t4', file:'t04-receiver-chips.html', title:'Inside a receiver: mixing, the superhet and radio chips', min:25},
  {id:'t5', file:'t05-i2c.html', title:'I²C: two wires, many chips', min:25},
  {id:'t6', file:'t06-analog-audio.html', title:'Analog audio: DACs, line level and volume', min:25},
  {id:'t7', file:'t07-checkpoint.html', title:'Checkpoint: receivers', min:30}
]},
{ id:'workshop', short:'Workshop', title:'Unit 8 · Workshop skills', blurb:'Hands-on skills every project needs.', lessons:[
  {id:'b2', file:'b02-soldering-safety.html', title:'Soldering and workshop safety', min:25}
]}
]},

projects: [
{ id:'walkie-talkie', short:'Walkie-talkie', title:'Walkie-talkie', tagline:'Two handsets that send your voice by radio, with no router and no phone.',
  blurb:'Build two identical ESP32 handsets with a digital microphone, an amplifier and a speaker. Hold the button to talk across the house.',
  level:'Soldering needed · two boards · about a weekend to build',
  needs:[{unit:'electricity'},{unit:'parts'},{unit:'sound'},{unit:'digital'},{unit:'radio'},{unit:'code', only:['c1','c2','c3','c4']},{unit:'workshop'}],
  lessons:[
  {id:'a1', file:'w01-big-picture.html', title:'How it works: follow your voice', min:15},
  {id:'b1', file:'w02-parts-tools.html', title:'Plan, parts and tools', min:25},
  {id:'k1', file:'w03-tour-setup.html', title:'Sketch tour 1: waking everything up', min:25},
  {id:'k2', file:'w04-tour-talk.html', title:'Sketch tour 2: talking, from mic to packet', min:25},
  {id:'k3', file:'w05-tour-listen.html', title:'Sketch tour 3: listening, from packet to speaker', min:25},
  {id:'k4', file:'w06-tinker.html', title:'Tinker with the code, and checkpoint', min:30},
  {id:'b3', file:'w07-wiring.html', title:'Wire one radio, then copy it', min:60},
  {id:'b4', file:'w08-upload.html', title:'Upload the sketch', min:30},
  {id:'b5', file:'w09-test-troubleshoot.html', title:'Test and troubleshoot', min:40},
  {id:'b6', file:'w10-field-lab.html', title:'Make it handheld and run the range lab', min:60},
  {id:'b7', file:'w11-what-next.html', title:'Graduation: what next?', min:15}
]},
{ id:'fm-radio', short:'FM/AM radio', title:'FM/AM radio', tagline:'A real broadcast receiver with a screen, tuning buttons and automatic station search.',
  blurb:'Build a digital FM and AM radio around an ESP32, an Si4732 radio chip, a small OLED screen and a speaker. It only listens. It never transmits.',
  level:'Breadboard build · one board · an afternoon to build',
  needs:[{unit:'electricity'},{unit:'parts'},{unit:'sound', only:['s1','s2','s3','s5']},{unit:'digital', only:['d1','d2','d5']},{unit:'radio', only:['r1','r2','r3','r4','r5','r6']},{unit:'code'},{unit:'receivers'},{unit:'workshop'}],
  lessons:[
  {id:'f1', file:'f01-big-picture.html', title:'How it works: from the air to your ear', min:20},
  {id:'f2', file:'f02-parts-tools.html', title:'Plan, parts and tools', min:25},
  {id:'f3', file:'f03-tour-setup.html', title:'Sketch tour 1: finding the chips and starting up', min:25},
  {id:'f4', file:'f04-tour-loop.html', title:'Sketch tour 2: buttons, tuning and the screen', min:30},
  {id:'f5', file:'f05-wiring.html', title:'Wire it on a breadboard', min:60},
  {id:'f6', file:'f06-upload.html', title:'Install the libraries and upload', min:30},
  {id:'f7', file:'f07-test-troubleshoot.html', title:'Test and troubleshoot', min:40},
  {id:'f8', file:'f08-experiments.html', title:'Experiments: band survey, antennas and night-time AM', min:60},
  {id:'f9', file:'f09-what-next.html', title:'Tinker with the code, and what next?', min:30}
]}
]};
