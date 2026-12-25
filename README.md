# Bad Wizard

**Version beta.2.** A drawing puzzle game. Each stage is a scenario, and you solve it by drawing the right spell. A small AI built into the game works out what you drew and casts that, whether or not it's what you meant.

## What's in it

- 51 levels, each with its own fantasy world, trouble and characters. All of them are open from the level picker.
- 20 spells to draw. Many levels have more than one answer, and tidier drawings score more stars.
- A spellbook that always makes a guess and always has a comment.

## How to play

Open `index.html` through a web server or GitHub Pages. Draw with a finger or mouse, then press **Cast!** It works in portrait and landscape.

## How the AI works

- `js/net.js` holds a small neural network (about 114,000 weights). It runs on the player's device, and drawings never leave it.
- It looks at each drawing five slightly different ways and averages the answers, then always picks its best guess. On a close call it leans towards a spell that would help.
- It was trained on computer-made doodles, including messy and half-finished ones, so real drawings may sometimes surprise it.
- Drawings are also scored on neatness.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `js/game.js` | Drawing pad, casting, results, sound |
| `js/levels.js` | The 51 puzzles and everything the spellbook says |
| `js/worlds.js` | The places |
| `js/foes.js` | Creatures, hazards and people |
| `js/art.js` | Dragon, knight, wizard, spells and lighting |
| `js/patchnotes.js` | Version number and what's new |
| `sw.js` | Offline play and updates |
| `js/recog.js` | Reads and scores drawings |
| `js/net.js` | The trained network |
| `tools/` | Makes the training doodles and trains the network |

To retrain, run these in `tools/`, then put the contents of `net.json` in `js/net.js`:

```
node make-doodles.js 11 340000 tr
node make-doodles.js 991 16000 te
python3 train.py
```

## Releasing an update

Add an entry to `js/patchnotes.js`, then change `VERSION` in both `js/patchnotes.js` and `sw.js`. Phones that already have the game will then show "New version ready: tap to update".

Fonts: Lilita One and Nunito, under the SIL Open Font License (see `fonts/`).
