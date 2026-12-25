# Bad Wizard

**Version 1.0.** A drawing puzzle game. Each stage is a scenario, and you solve it by drawing the right spell. A small AI built into the game works out what you drew and casts that, whether or not it's what you meant.

## Stage 1

A dragon is about to roast a knight. Draw something that will save him.

The better the drawing, the stronger the spell. Get it wrong and something else happens: there are 10 spells to discover.

## How to play

Open `index.html` through a web server or GitHub Pages. Draw with a finger or mouse, then press **Cast!** It works in portrait and landscape.

## How the AI works

- `js/net.js` holds a small neural network (about 35,000 weights). It runs on the player's device, and drawings never leave it.
- It knows shield, sword, flame, water, lightning, heart, star, bubble, rain cloud and umbrella, plus "no idea".
- It was trained on computer-made doodles, so real drawings may sometimes surprise it.
- A shield is also scored on joined edges, good shape and even sides.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `js/game.js` | Drawing pad, casting, results, sound |
| `js/art.js` | Scenery, characters, spells and lighting |
| `js/recog.js` | Reads and scores drawings |
| `js/net.js` | The trained network |
| `tools/` | Makes the training doodles and trains the network |

To retrain, run these in `tools/`, then put the contents of `net.json` in `js/net.js`:

```
node make-doodles.js 1 160000 tr
node make-doodles.js 99 14000 te
python3 train.py
```

Fonts: Lilita One and Nunito, under the SIL Open Font License (see `fonts/`).
