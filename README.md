# Bad Wizard

**Version beta.11.** A drawing puzzle game. Something is going wrong, and you fix it by drawing the right spell. A small AI built into the game works out what you drew and casts that, whether or not it's what you meant.

## What's in it

- **301 levels in six areas:** Storybook Kingdom, The Deep, The Wild West, Outer Space, Dino Land and The Land of Nonsense, then one last page.
- **Spell chains:** from The Deep onwards you cast several spells in the right order, with three hearts.
- **It gets harder:** clocks, wobbly paper, mirror paper, vanishing ink, low ink and a fussy spellbook.
- **581 things it can recognize.** 36 of them are spells that solve levels. The rest are wonderful mistakes, each with its own picture, its own antics and its own joke about the level you are in.
- **More than one right answer:** 250 levels accept anything that would sensibly work, for full marks.
- **Hints** that start easy and get trickier in later levels.
- **A voice for every area:** storyteller, soggy sea book, cowboy, robot, caveman and pure nonsense.
- **Villain Siege:** they march on your wall in real time. Draw what each one is thinking about.
- **Your cities:** one for every area. They start out wrecked or empty, and the stars you earn there rebuild them. The people you saved and the creatures you beat move in, and some of them ask for favors.
- **Living drawings:** your own scribble gets up and does the job. It can be switched off on the menu.
- **Lucky accidents:** 270 wrong spells that win anyway, three for every villain. Two stars the first time, one if you reuse it.
- **Close enough:** draw a garden hose when you needed water and it will make do, for two stars at most.
- **Things seen:** a collection of everything it has ever thought you drew.
- **Stars:** up to three a level. They open new areas and 25 prizes (hats, robes, inks, pets, spellbook voices and Spell Rush).
- **A spellbook** that always makes a guess and always has a comment.

## How to play

Open `index.html` through a web server or GitHub Pages. Draw with a finger or mouse, then press **Cast!** It works in portrait and landscape, and offline once it has loaded.

## How the AI works

- `js/net.js` holds a small neural network (about 1.7 million weights). It runs on the player's device, and drawings never leave it.
- It looks at each drawing three slightly different ways, averages the answers, and always picks its best guess. It leans towards a spell that would help.
- When it is wrong, the player can tap "That's not what I drew". It remembers that drawing on the device and checks new ones against it.
- 320 of the 581 things were learned from real people's drawings, about 12,000 of each. The other 261 were learned from icons, handwriting fonts and computer-made doodles that were bent, wobbled and scribbled on, so it is less sure of those.

How good is it? On 2,900 drawings by real people that it had never seen, it gets the spell right about 92% of the time in play (the version before managed 74% on the same drawings, choosing between only 36 things). With no help from the level, choosing between all 581, it names 76% of real people's drawings correctly. It scores 94% on the things learned from icons and computer-made doodles, but that was measured on more of the same, so expect less from real hands. Hardest for it: coolers, markers, bears and squiggles.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `js/game.js` | Menus, drawing pad, casting, results, sound |
| `js/levels.js`, `js/levels2.js` | The puzzles and everything the spellbook says |
| `js/worlds.js`, `js/worlds2.js` | The places, the areas and the star prizes |
| `js/foes.js`, `js/foes2.js` | Creatures, hazards and people |
| `js/art.js` | Dragon, knight, wizard, spells and lighting |
| `js/stuff.js` | Everything it can recognize, the jokes, and which things are close enough |
| `js/answers.js` | Every level's extra right answers, and what the spellbook says about them |
| `js/alive.js` | Brings the player's drawing to life |
| `js/citykit.js` | Every building, drawn from blocks |
| `js/cityquests.js` | City names, favors and what people say |
| `js/city.js` | The city view, the rebuilding and the quests |
| `js/books.js` | Spellbook covers |
| `js/luck.js` | Lucky accidents |
| `js/intros.js` | Level openings, reworded to be fair |
| `js/hints.js` | Hints in three strengths |
| `js/pictures.js` | A small picture of each thing |
| `js/recog.js` | Reads, scores and remembers drawings |
| `js/net.js` | The trained network |
| `js/patchnotes.js` | Version number (and patch notes, once out of beta) |
| `sw.js` | Offline play and updates |
| `tools/` | Makes the training pictures and trains the network |

To retrain, get the Quick, Draw! drawings as one CSV per thing, then run these in `tools/`:

```
node unpack-drawings.js 0 path/to/csvs/ && node unpack-drawings.js 1 path/to/csvs/
node make-doodles.js names
node make-doodles.js 101 3000000 data/a && node make-doodles.js 202 3000000 data/b
node make-doodles.js 77 58000 data/t test
python3 train.py 1.6
python3 export.py beta.12
```

## Releasing an update

Change `VERSION` in both `js/patchnotes.js` and `sw.js`. Phones that already have the game will then show "New version ready: tap to update". No patch notes while the game is in beta.

Fonts: Lilita One and Nunito, under the SIL Open Font License (see `fonts/`).

## Credits

- Real drawings: [The Quick, Draw! Dataset](https://github.com/googlecreativelab/quickdraw-dataset), made available by Google, Inc. under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They were turned into small pictures and used for training. The drawings themselves are not in this repository.
- Pictures: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). Others are recolored from Tabler Icons (MIT), Lucide and Lucide Lab (ISC), Hugeicons (MIT), Iconoir (MIT), IconPark (Apache 2.0), Temaki (CC0), [Solar](https://www.figma.com/community/file/1166831539721848736) by 480 Design (CC BY 4.0), [Streamline](https://streamlinehq.com) (CC BY 4.0) and [Game-icons.net](https://game-icons.net) (CC BY 3.0). Some are original.
- Line shapes for training (`tools/data/icons2.json`) were traced from the sets above plus Phosphor (MIT), Mynaui (MIT), Boxicons (MIT), Guidance (CC BY 4.0), Maki (CC0) and EmojiOne Monotone (CC BY 4.0). Letters were traced from handwriting fonts under open licenses.
