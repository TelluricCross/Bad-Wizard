# Bad Wizard

**Version beta.3.** A drawing puzzle game. Something is going wrong, and you fix it by drawing the right spell. A small AI built into the game works out what you drew and casts that, whether or not it's what you meant.

## What's in it

- **301 levels in six areas:** Storybook Kingdom, The Deep, The Wild West, Outer Space, Dino Land and The Land of Nonsense, then one last page.
- **Spell chains:** from The Deep onwards you cast several spells in the right order, with three hearts.
- **It gets harder:** clocks, wobbly paper, mirror paper, vanishing ink, low ink and a fussy spellbook.
- **36 things to draw**, from shields to sandwiches.
- **Stars:** up to three a level. They open new areas and 25 prizes (hats, robes, inks, pets, spellbook voices and Spell Rush).
- **A spellbook** that always makes a guess and always has a comment.

## How to play

Open `index.html` through a web server or GitHub Pages. Draw with a finger or mouse, then press **Cast!** It works in portrait and landscape, and offline once it has loaded.

## How the AI works

- `js/net.js` holds a small neural network (about 151,000 weights). It runs on the player's device, and drawings never leave it.
- It looks at each drawing five slightly different ways, averages the answers, and always picks its best guess. On a close call it leans towards a spell that would help.
- When it is wrong, the player can tap "That's not what I drew". It remembers that drawing on the device and checks new ones against it.
- It was trained on computer-made doodles, including messy and half-finished ones, so real drawings may sometimes surprise it.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `js/game.js` | Menus, drawing pad, casting, results, sound |
| `js/levels.js`, `js/levels2.js` | The puzzles and everything the spellbook says |
| `js/worlds.js`, `js/worlds2.js` | The places, the areas and the star prizes |
| `js/foes.js`, `js/foes2.js` | Creatures, hazards and people |
| `js/art.js` | Dragon, knight, wizard, spells and lighting |
| `js/recog.js` | Reads, scores and remembers drawings |
| `js/net.js` | The trained network |
| `js/patchnotes.js` | Version number and what's new |
| `sw.js` | Offline play and updates |
| `tools/` | Makes the training doodles and trains the network |

To retrain, run these in `tools/`, then put the contents of `net.json` in `js/net.js`:

```
node make-doodles.js 21 470000 tr
node make-doodles.js 992 23500 te
python3 train.py
```

## Releasing an update

Add an entry to `js/patchnotes.js`, then change `VERSION` in both `js/patchnotes.js` and `sw.js`. Phones that already have the game will then show "New version ready: tap to update".

Fonts: Lilita One and Nunito, under the SIL Open Font License (see `fonts/`).
