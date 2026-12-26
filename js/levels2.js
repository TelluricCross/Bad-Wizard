// Levels 51 to 300. One line each: title | trouble | spells in order (/ = either works) | the puzzle | when it works
const ABBR = { sh: 'shield', sw: 'sword', fl: 'flame', wa: 'water', li: 'lightning', he: 'heart', st: 'star', bu: 'bubble', cl: 'cloud', um: 'umbrella', ke: 'key', la: 'ladder', mo: 'moon', su: 'sun', sn: 'snowflake', fi: 'fish', fw: 'flower', no: 'note', bo: 'boat', ha: 'hammer', sa: 'sandwich', pi: 'pizza', hs: 'house', tr: 'tree', ca: 'cat', sm: 'smiley', cr: 'car', mu: 'mushroom', ap: 'apple', cu: 'cup', cw: 'crown', sk: 'skull', ba: 'balloon', ic: 'icecream', bn: 'bone', ar: 'arrow' };
const TEXT = [
/* ---------------- the deep ---------------- */
`Shark Snack|shark|fi|The shark says he only wants a little bite. Give him one that is not us.|He took the fish and left a five star review.
Pinch Me|crab|sh|This crab pinches first and asks questions never. Get something solid in the way.|Clang. He pinched the shield and hurt his feelings.
Low Battery|eel:m|li|The electric eel has gone flat. He is just an eel now. Top him up.|Fully charged. He is running the whole reef's fairy lights.
Shy Clam|clam|he|The clam will not open up. Emotionally or otherwise. Be kind.|She opened right up. We were there for three hours.
Jelly Disco|jelly|no|The jellyfish throw a party every night and every night there is no music.|They have no bones and they are STILL better dancers than you.
Who Turned Out the Sea|angler|st/su/fl|The lanternfish's bulb went and now nobody can see his teeth. That is worse.|Lights on. Oh no, that is so many teeth. Lights off?
Puffed Up|puffer|mo|He puffed up on Monday. It is Thursday. Someone put this fish to bed.|Pssssshhhh. He deflated in his sleep and flew twice around the reef.
Lost Pearl|clam:p|ke|The clam locked her pearl away and swallowed the combination.|Click. The pearl is out. It is wearing sunglasses.
Sub Standard|sub|ha|The submarine has a dent and a drip and a very bad attitude. Fix it. Loudly.|Bang, bang, good as new. It tooted at you. That is thank you.
King Crab|crab:g|sn>ha>cw|He wants a crown, but first he has to stop moving. Chill him, crack the ice, crown him.|All hail King Crab the First. His first law is no butter.
Whale Hello|whale|no>fi|The whale is lonely and hungry, in that order. Sing first. Snacks after.|He sang back. It lasted forty minutes and we all cried.
Shark Dentist|shark:b|mo>ha|Knock him out gently, then see to that tooth. Not the other way round. NOT the other way round.|One tooth out, one happy shark, zero witches bitten.
Shocking Behavior|eel|bu>he|Do not touch the eel. Get safe inside something round, THEN tell him he is loved.|He has never had a hug. He still has not. Nobody is that brave.
Clam Jam|clam:g|fl>no|Warm her up until she opens, then give the band something to play.|She claps along. It is the only thing she can do. She is great at it.
Glow Up|jelly:b|st>fw|He is the only jelly who does not glow. Fix that, then pin something pretty on him.|He is gorgeous and he knows it.
Spike Problem|puffer:r|sh>he|He is only spiky because he is scared. Block the spikes, then show some love.|He went soft. Literally. You could lose a boat in there.
Man Overboard|kraken|bo>sh|Get the sailor something to sit in. Then get something between him and those arms.|Eight arms and he still could not get past one shield.
Deep Sleep|angler:s|wa>mo|He is dried out and grumpy. Top up his water, then turn out the light.|He snores bubbles. They are perfect little bubbles.
Leaky Sub|sub:r|ha>wa|Patch the hole first, then fill her tanks. If you fill first we have to start again.|Watertight. Finally. The captain has stopped screaming.
The Admiral's Shark|shark:g|sw>fi>cw|Duel him, feed him, then make him an admiral. That is how the navy works. I checked.|Admiral Bitey reporting for duty.
Pearl Diver|clam|la>ke|The pearl is at the top of a very tall clam. Climb up, then unlock it.|Got it! It is a gobstopper. Do not tell the clam.
Tangled|jelly:t|sw>he|Snip the poor thing out of that net and then say something nice.|Free! It would hug you, but you would be in hospital for a week.
Crab Rave|crab:p|no>li|First the beat. Then the light show.|Side step. Side step. Side step. It is the only move he has.
Sea Storm|whale:s|um>su|Something to keep the rain off, then something to send the storm home.|Blue skies. The whale took credit.
Cold Current|puffer:i|fl>fi|He is frozen solid with his mouth open. Thaw him, then feed him before he complains.|He complained anyway. The fish was a bit warm.
Haunted Wreck|ghostShip|st>ke|Light up the wreck, then open the captain's chest.|Inside was a note: I owe you one treasure.
Message in a Bubble|sub:b|bu>he|Send a message to the surface. Put it in something that floats, and make it a love letter.|The lighthouse keeper has read it. She is blushing at sea level.
Eel Meal|eel:t|fi>li|Feed him first. THEN plug him back in. Never charge an eel on an empty stomach.|He burped and every light on the coast came on.
Shell Shock|clam:s|ha>fw|Knock politely with something heavy. When she opens, have flowers ready.|She forgave you for the knocking. The flowers did all the work.
The Big Three|shark:s|no>fi>mo|Three moods, one shark. Bored, hungry, tired. Fix them in that order.|Entertained, fed, asleep. That is parenting.
Traffic Jam|whale:b|ar>bo|The whale is parked across the harbor. Point him the right way, then lead him out.|He indicated and everything. Lovely manners for a building.
Crabby Morning|crab:b|cu>su|Do not talk to him yet. Coffee first. Then you can open the curtains.|He said good morning. He has never said that before.
Sunken Orchestra|angler:g|no>st|Give the orchestra a tune, then put a spotlight on the soloist.|The lanternfish took a bow. He ate the front row, but still.
Ink Spill|kraken:p|wa>sm|Rinse off the ink, then cheer him up. He has been trying to write a poem.|The poem is about you. It does not rhyme. Say you like it.
Bubble Trouble|jelly:g|sw>bu|Pop the old bubble, then make him a fresh one. He is very fussy about bubbles.|He has moved in. He is measuring for curtains.
Barnacle Bill|sub:t|ha>bo|Chip off the barnacles, then give her a tow.|She is two tons lighter and calls you darling.
Fish and Ships|ghostShip:b|fi>sh|The ghosts want supper. Then they will want a fight. Be ready for both.|Feed a ghost and it goes right through him. Tragic, really.
Puff Piece|puffer:g|mo>st>no|Bedtime for the pufferfish. Moon, nightlight, lullaby. He is strict about it.|He is asleep. Nobody breathe near him. He pops.
Under Pressure|eel:r|sh>bu|It is all closing in. Hold it back with something strong, then make some breathing room.|We can breathe! One of us did not need to. I am a book.
Whale's Belly|whale:r|fl>no>la|We have been swallowed. Light a fire, make him sing, and climb out while his mouth is open.|Achoo! We are free, we are damp, and we never speak of this.
Pearl Thief|crab:s|ar>sw|Work out which way he ran, then challenge him to a duel.|He surrendered sideways.
Lonely Lantern|angler:p|he>st|Everyone swims away from him. Go the other way with something kind, then something bright.|He has a friend now! Please back up slowly.
Tidal Rave|jelly:r|li>no>su|Lights, then music, then send them all home when the sun comes up.|Best night of their lives. They live about a week, so it counts.
Clam Bake|clam:r|fl>um|She would like a sauna. Then she would like some shade. She is on holiday.|She tipped you. It was sand. It is always sand.
Lost at Sea|kraken:g|st>ar>bo|Find north, show us the way, get us out of here.|The kraken waved us off. With all of them. It took a while.
Shark Therapy|shark:i|sn>he|He is a hothead. Cool him down, then ask him about his mother.|A real breakthrough. He cried. The sea level went up.
Old Rusty|sub:m|wa>ha>li|Wash her, bash her, then restart her. That is the whole manual.|She runs! In a circle, but she RUNS.
Whale Wedding|whale:p|fw>no>he|Flowers, then music, then the important bit. Do not get the order wrong at a wedding.|They kissed. The tide came in. Everyone is soaked.
Midnight Zone|angler:r|bu>st>sw|Deepest, darkest, nastiest bit of the sea. Take air, take light, take something sharp.|He flinched. You made the monster from the midnight zone FLINCH.
The Kraken Awakes|kraken:r|no>fi>sh>mo|He is up, he is cross, he is enormous. Calm him, feed him, survive him, then tuck him in.|The terror of the deep is asleep and he is sucking a tentacle.`,
/* ---------------- the wild west ---------------- */
`High Noon|bandit|sh>sw|He draws first. You block. Then you draw. That is a joke about drawing.|He was fast. You had a better pencil.
Cactus Hug|cactusMan|he>fw|Nobody hugs the cactus. Send love from a distance, then something for his hat.|He bloomed. Then he hugged somebody. We lost a good hat.
Runaway Train|train|wa>ha|Her firebox is out of control. Put it out, then fix the brakes.|She stopped one inch from the cow. The cow did not even look up.
Bull at a Gate|bull|fw>ke|Give him something nice to look at, then let him out into the field.|He is just standing there, smelling it. Look at him.
Buzzard's Breakfast|vulture|sa>mo|He has been circling us since Tuesday. Pack him a lunch, then put him to bed.|He says it is the first meal that did not run.
Rattled|snake|no>su|Charm him with a tune, then give him a warm rock to lie on.|He is purring. Snakes do not purr. Leave slowly.
Twister|tornado|la>sn|There is a cow up there. Fetch her down, then freeze that thing solid.|A frozen tornado. The kids are already sliding down it.
Sting in the Tale|scorpion|sh>ha|Block the tail. Bonk the scorpion. It is not complicated.|He is seeing stars. Little scorpion-shaped ones.
Saloon Trouble|skeletons|cu>no|The skeletons want a drink and a tune. Drinks first or they get rattly.|The coffee went straight through them. The floor is ruined.
The Sheriff's Star|bandit:s|ar>sw>st|Track him, beat him, then pin something shiny on whoever did it.|There is a new sheriff in town. Oh dear. It is you.
Dust Bowl|tornado:g|um>wa|Keep the dust off us, then give this poor land a drink.|One bean came up. The town is throwing it a parade.
Gold Rush|golem:g|ha>ke|Crack the rock, then crack the safe inside the rock. Miners are very cautious.|It was full of smaller rocks. They are thrilled.
Cattle Call|bull:b|no>ap|Call him over with a song, then give him a crunchy red treat.|He ate the treat, the bucket and the song.
Prickly Pair|cactusMan:p|wa>he|They had a fight and neither has had a drink in a year. Water first. Then make up.|They are holding hands. Everyone wince together.
Snake Oil|snake:g|cu>sk|He is selling a miracle cure. Pour a cup. Then put the correct warning label on it.|He says it cured his arms. He has no arms.
Night Train|train:s|su/st>ar|She cannot see the track. Give her light, then a direction.|Choo choo. That is all she said, but it was heartfelt.
Vulture Culture|vulture:p|hs>fw|He wants to settle down. He needs a place, then something for the window box.|He has put up a little sign: No Dying On The Lawn.
Desert Cruise|sandworm|bo>su|There used to be a sea here. Bring something that floats and pretend it is a lovely day.|We are sailing on sand. The worm is waterskiing.
Cowboy Coffee|bandit:r|fl>cu|You cannot reason with him before coffee. You cannot make coffee before you make a campfire.|He has put down the dynamite. He would like a biscuit.
Bandit Queen|bandit:p|sh>li>cw|Take her shot, spook her horse, then steal the thing off her head.|She curtsied. Classiest robbery I have ever been to.
Scorpion King|scorpion:g|sw>cw|Beat him fair and square. Then be nice about it and let him be king anyway.|He is a very fair king. The tail is only for parking disputes.
Ghost Town|ghosts|hs>su|There is nobody left. Put a home back up, then open the curtains.|The ghosts have moved into the attic. They pay on time.
Tumbleweed Tango|tornado:p|no>sw|It only wants to dance. Start the music, then cut in.|It dipped you. My pages are all in the wrong order now.
Dry Gulch|cactusMan:r|cl>bu|Make it rain, then make it bubbly. The town has not had a bath since spring.|The whole town is clean. Nobody recognizes each other.
Snakes and Ladders|snake:t|la>ap|Up the ladder, not down the snake. Then grab the fruit at the top.|You won! He is a sore loser and he is also all one arm.
Bank Job|doorFace|ke>sh|Open the vault. Then get behind something, because the alarm shoots.|We only came to make a deposit.
Stampede|bull:r|ar>um>fw|Turn them, shade them, then give them something to chew.|Four hundred bulls having a picnic. You did that.
Rattle and Hum|snake:p|no>he|He has written a love song. Play it for him, and then draw what it is about.|It is about a garden hose. They are very happy.
Wanted: Alive|vulture:r|ar>sh>ke|Find the outlaw's nest, dodge the feathers, open the cage.|The prisoner was a chicken. She did it, though.
Big Boss Train|train:g|sn>ha>fl>ar|Freeze the wheels, fix the axle, relight the boiler, point her west. In that order, engineer.|All aboard! I have always wanted to say that. All ABOARD!
Oasis or Not|angrySun|cl>wa|That oasis is a mirage. Give us shade, then make a real one.|Real water! There is a fish in it. The fish is also surprised.
Medicine Show|bandit:g|cu>he>no|Drink, love, then a song. That is his whole miracle act.|A tear ran down his moustache. It took a week to get there.
Horseshoe Luck|bull:g|ha>st|Hammer out a horseshoe, then make a wish.|He got his wish. He is wearing FOUR shoes.
Cactus Jack|cactusMan:g|sw>sm|Give him a shave, then show him how he looks.|He looks twenty years younger. He looks like a cucumber.
Prairie Fire|imps|wa>cl>tr|Splash it, rain on it, then plant something so it was not all for nothing.|In a hundred years that will be very good shade.
Buzzards' Ball|vulture:b|cw>no|Crown the ugliest bird, then start the waltz. It is a western tradition.|They all won. It is a very ugly bird.
Mine Cart Madness|golem|ar>sh>la|Pick a tunnel, duck behind something, climb out of the hole.|We are out! I left my bookmark in there. Go on without it.
Lightning Rustler|eel:g|um>li|He is stealing thunderbolts. Cover up, then take one back.|You out-thundered a thunder thief. Your hair is magnificent.
Sundown Showdown|scorpion:r|sh>su>mo|Survive till dawn, survive till dusk. Block, then day, then night.|He got bored. You won by staying up late.
The Good, the Bad and the Prickly|cactusMan:s|he>sw>sn|One is good, one is bad, one needs a cold drink. Love, steel, ice.|The prickly one is singing now. It is mostly whistling.
Rodeo Clown|bull:p|sm>no>ap|Make him laugh, make him dance, then pay him. He is a professional.|Eight seconds! He sat on YOU, but still, eight seconds.
Telegram for You|train:p|li>he|Get the telegraph buzzing, then send something soppy down the wire.|STOP. She loves him too. STOP. This is costing a fortune. STOP.
Coyote Moon|werewolf|mo>bn|He is waiting for his cue to howl. Give him that, then give him a treat.|Best performance of his career. He buried the reviews.
Dust Devil|tornado:r|st>sn>um|Wish it away. If that fails, freeze it. If that fails, hide under something.|The third one worked. It always does.
Snake Pit|snake:s|la>fl>no|Get up high, scare them back, then play them out.|They left in a conga line. It was one snake.
The Last Stagecoach|bandit:b|cr>sh>ar|The coach lost its wheels. Bring some, bring cover, and tell them where to go.|You invented the car. Nobody is ready for that.
Pony Express|unicorn|ap>ar>st|Feed the pony, show it the way, give it a sticker for trying.|Neither snow nor rain. The horn is for the letters.
Miner's Lunch|skeletons:g|fl>sa>cu|Forty years down a mine. Light the stove, then a proper lunch, then something hot.|It fell out of their ribs. They said it was delicious.
Dead Man's Canyon|sandworm:r|la>sw>sk|Climb down, fight your way through, then leave a warning for the next idiot.|The sign says: Do Not. It covers everything.
The Outlaw Dragon|dragon:g|sh>wa>ha>ke|He robbed every bank from here to the coast. Block, douse, bonk, then open his saddlebags.|It was all chocolate coins. He is so embarrassed.`,
/* ---------------- outer space ---------------- */
`We Come in Peace|alien|sm>he|It has three eyes and it is not sure about us. Smile, then mean it.|It smiled back. It is mostly mouth. We are friends now.
Houston|rocket|ha>fl|The rocket is broken and cold. You know what to do. Bash, then burn.|Three, two, one, oh it went early.
Parking Violation|ufo|ar>st|He parked on a planet. Show him where to go, then give him something for good behavior.|He is now parked on a DIFFERENT planet.
Open the Door|computer|ke>no|The computer will not open the door. Try the obvious thing, then sing to it.|It says it knows a song about a daisy and would we like to hear it.
Hungry Hole|blackHole|pi>mo|It eats everything. Give it a slice, then persuade it that it is full.|It burped out a sock, a comet and my chapter seven.
Ring Cycle|planet|wa>no>he|A planet with a cough. Give it a drink, a song and some sympathy.|It coughed up a moon. It is a girl.
Mind Over Matter|brain|sh>mo|He is reading your mind. Block it, then put him to sleep before he gets to the good bits.|He got as far as the sandwich.
Space Dust|cleaner|li>wa|The vacuum has lost its charge and it is full of comet. Zap it, rinse it.|In space, no one can hear you clean.
Moon Cheese|cat|sa>cu|The moon cat was promised cheese. Do something with bread. Then a drink, she is not an animal.|She is an animal. She knocked it off the moon.
Take Me to Your Leader|alien:g|ar>sh>cw|Point the way, block the laser, then find something that makes you look like a leader.|It bowed. Do NOT let this go to your head.
Asteroid Belt|meteors|um>sh|Something for the little rocks. Then something for the big ones.|Ping, ping, ping, BONG.
Zero Gravity Tea|robot|cu>bu|Pour it. Then catch it, because it is floating off.|A perfect round ball of tea. He is chasing it with a biscuit.
Signal Lost|computer:b|la>li>st|Climb the tower, power the mast, then make it blink.|We have a signal! It is an advert.
Red Planet Blues|alien:r|no>fw|He is feeling blue, which is awkward for him. Play the blues, then grow something.|First flower on Mars. He has named it Kevin.
Warp Speed|rocket:b|fl>ar>cr|Fire it up, aim it, then make it go like something with wheels.|We arrived before we left. My index is ruined.
Black Hole Sun|blackHole:r|su>sn>st|It swallowed the sun. Give it another. Too hot, so cool it down. Then something small and twinkly, for later.|It has had a sun, some ice and a twinkle. It says that was a proper three-course meal.
Abduction|ufo:t|la>bn>sh|They have beamed up the dog. Go up, call him, and cover the retreat.|The dog did not want to leave. The dog was in charge.
Space Whale|whale:s|no>st>fi|It crossed a galaxy for this. A song it knows, a light to steer by, a bit of supper.|It sang the whole way home. We will hear it in nine million years.
Robot Uprising|robot:r|sw>he>li|Fight it off. Then make it feel something. Then restart it with its new feelings.|It is writing poetry. It rhymes everything with 'zero'.
The Overmind|brain:g|sh>no>mo>sk|Shut him out, scramble him, switch him off, and put up a poison sign.|All that brain and he never saw you coming.
Cosmic Laundry|cleaner:p|bu>su>ha|Soap it, dry it, then fix what you just broke.|The robot is sparkling. The bubbles have reached Saturn.
Little Green Men|alien:t|hs>ic>st|They are homesick. A house, a treat, and something to remember home by.|They have asked if you can be their mother. Weekends only.
Satellite of Love|ufo:p|he>li>no|Broadcast it. First the feeling, then the power, then the tune.|Every radio in the galaxy is playing your song. Two complaints.
Gravity Check|planet:b|ap>la|Drop something famous for falling, then get back up.|It fell on his head. Another genius ruined.
Comet Tail|meteors:b|sn>ar|It is melting. Refreeze it, then send it back round. See you in 76 years.|It has already texted.
Meteor Shower|meteors:r|cl>um>bu|You want a shower? Clouds. Now cover up. Now add bubbles.|Squeaky clean, slightly on fire.
Alien Autopsy Turvy|alien:p|sk>he|It is playing dead. Give it an X-ray, then find its heart.|It has nine. They all went ping.
Hyper Sleep|computer:s|mo>ke>cu|Put the crew to bed. A hundred years later, unlock the pods. Then coffee. So much coffee.|One of them wants five more minutes.
Planet of the Hats|planet:p|cw>um>sm|Planets do not usually have hats. Try a fancy one, then a practical one. See if it smiles.|It is wearing both. It looks like my aunt.
Captain's Log|kraken:t|tr>fl>sh>st|The captain's log is an actual log. Grow it, burn it, hide from the smoke, set course.|Captain's log: it was wood. End of log.
Stuck in Orbit|rocket:r|wa>fl>ar|Coolant, then thrust, then steering. Do it in the wrong order and we become a firework.|We are not a firework! I had a will written and everything.
Laser Tag|ufo:r|sh>sw>um|Block. Strike back. Then hold something up over your head, because he always shoots at the ceiling at the end.|He shot the ceiling. It rained sparks. You were ready. I am in love.
The Vending Machine|computer:g|ke>sa>ap|It ate our money. Open it up and get the lunch, then the fruit. We are not savages.|It gave change. It has never done that.
Nebula Nursery|jelly:b|cl>st>mo|This is where stars are born. Make the cloud, make the star, then hush, it is sleeping.|Seven pounds, eleven ounces, four million degrees.
Tinfoil Hat|brain:t|um>sh>sm|Cover your head. Now cover your chest. Now act natural.|He knows. He has always known. He likes you anyway.
Space Cowboy|bandit:t|ar>sh>st|Same as last time, but in space. Find him, block him, badge him.|He is under arrest, and also under a dome.
Return to Sender|alien:b|ba>he>ar|Tie a balloon to it, sign it with love, point it home.|They wrote back. It says 'who is this'.
Clogged Airlock|slime|sn>ha>ke|Something green is stuck in the door. Freeze it, smash it, open up.|It was the captain's lunch. It was from March.
Moonwalk|golem:i|la>no>st|Climb down, put some music on, then do the walk and leave a mark.|One small step for man, one giant slide backwards.
Queen of the Hive Ship|bee:p|fw>cw>no|Your Majesty wants tribute, respect and entertainment. I can see where the bees get it.|She has declared you an honorary drone. It is not a compliment.
Battery Farm|robot:g|li>su>he|Charge it fast, then charge it slow, then charge it with feeling.|It is at 101 percent. It is crying oil.
Anti-Gravity Boots|cleaner:r|la>ba>sw|Up you go. Further up. Too far. Pop it.|You came down on the villain. We are calling that a plan.
Time Loop|computer:p|cu>ke>mo|We have done this before. Coffee. Unlock the door. Then wait for night, before it all starts again.|We have done this before.
Dark Matter|blackHole:s|st>li>su|Small light. Medium light. ALL the light.|It turns out dark matter is just shy.
Alien Chef|alien:r|fl>pi>ic|Heat the oven, make the main, then dessert. It has eleven stomachs and it is judging you.|Nine out of eleven stomachs. That is a rave.
Crash Landing|rocket:s|um>bo>hs|Slow us down, float us in, then I suppose we live here now.|It is not much, but the rent is astronomical.
Mutiny|robot:s|sh>sw>cw|Defend the bridge, take back the bridge, look good on the bridge.|Captain Wizard. I hate how much that suits you.
Lost in Space|ufo:s|st>ar>li>no|Find a star. Follow it. Phone home. Put on some traveling music.|Your mother says hello and are you eating.
Brains Trust|brain:r|bu>sn>ha>wa|Bottle him, chill him, crack him, rinse him. He asked for a spa day.|He says it was mind-blowing. He would.
Suspicious Moon|planet:s|sh>li>sw>su|It is a small moon with legal problems. Block the beam, cut the power, find the gap, light it up.|We cannot say what that was, but it is not there any more.`,
/* ---------------- dino land ---------------- */
`Tiny Arms|trex|he>ap|He cannot reach anything and it is making him mean. Say something kind, then pass him a snack.|He tried to hug you. It was mostly chest.
Three Horns, No Brakes|trike|sh>fw>ar|Block, bribe, then point him somewhere else. Quickly. QUICKLY.|He went that way. There is no longer a 'that way'.
Flap Flap|ptero|fi>no>hs|She steals fish. So give her one, sing her down, and build her somewhere to live.|She has put up curtains. They are also fish.
Long Story|bronto|la>tr>cu|Climb up to say hello, bring him his greens, then settle in. His stories are as long as his neck.|We are at the part where he was an egg.
Bad Hair Millennium|mammoth|sw>wa>sm|Trim the fringe, wash the rest, then hold up a mirror. A happy one.|He can SEE. He had no idea any of us were here.
Spiky Situation|stego|sh>mu>mo|Mind the tail, bring him a snack from the forest floor, then it is nap time.|His brain is the size of a walnut and it is dreaming about walnuts.
Clever Girls|raptors|bn>sh>ke>ar|They can open doors. Distract them, block them, lock up, then run in the correct direction.|They opened the door. They said thank you for the bone.
Man-Eating Plant|plant|wa>su>sa|It is only cranky because it is neglected. Water, sunlight, then lunch that is not you.|It licked you. It has a tongue. Do not think about it.
Tar Very Much|trex:s|la>wa>bu|He is stuck in the tar. Get him out, rinse him off, then a proper soapy scrub.|He was pink this whole time.
Fire, the Invention|mammoth:i|tr>li>fl>ha|Let us invent fire. Get wood, wait for weather, get fire. Now invent hitting things.|Congratulations. You have caused history.
Eggs Benedict|hatchling|fl>hs>he|Someone left an egg out in the cold. Heat, shelter, love. In that order.|It hatched! It is called Benedict. No, not like that.
Extinction Event|meteors|sh>um>wa|I know how this one ends. Let us change it. Big shield, small shield, bucket.|The dinosaurs lived! Well. That changes the next few chapters.
Dino Disco|trike:p|li>no>st|Lights. Music. Glitter ball. They have waited sixty-five million years.|The floor broke. Everyone agrees it was worth it.
Nest Pest|ptero:r|sh>ar>ap|Hold her off, point at something shiny, then swap the egg for something egg-shaped.|She is sitting on an apple. She has never been prouder.
Neck and Neck|bronto:p|he>no>fw|Two long necks, one long crush. Say it, sing it, hand over a bouquet.|They have tied themselves in a bow.
The Big Sneeze|mammoth:r|fl>cu>um|He has a cold. Warm him, get something hot down him, then take cover. TAKE COVER.|I am a book. I do not dry quickly.
Raptor Rapture|raptors:b|no>sa>mo|Soothe them, stuff them, snooze them.|Three raptors, one blanket. One of them is snoring in Latin.
Ice Age Now|mammoth:b|sn>hs>fl>cu|Brrr. Make it colder so we can build with it. Now build. Now a fire. Now cocoa.|Cozy! We invented the ski lodge.
Volcano Birthday|volcano|sn>ic>ba|Cap the lava, serve dessert, hang something up. He is four billion today.|He blew out the candle. The candle was a forest.
King of the Dinosaurs|trex:g|sh>sw>he>cw|You know the drill by now. Survive him, impress him, befriend him, then make it official.|He cannot put it on himself. You had to help. It was lovely.
Carnivore's Salad|plant:p|mu>tr>ap|The plant would like to try being vegetarian. Fungus, greens, fruit. Yes, I know. Do not mention it.|It says it feels lighter. It ate the salad bar. The BAR.
Fossil Record|skeletons:g|ha>bn>sk>st|Dig, find a bit, find a better bit, then give it a gold star and put it in a museum.|It says 'do not touch'. It is waving at people.
Swamp Ferry|frog:r|bo>fl>fi|Cross the swamp, light the way, and tip the ferryman.|The ferryman was a frog. He has taken your coat as well.
Tail Spin|stego:r|sh>no>ha|Duck the tail, find the rhythm of it, then nail it down.|He is a very good fence now.
Eggstraction|ptero:g|la>sh>ba|Up the cliff, past the beak, then float down gently with the egg.|Best omelet I never had. We gave it back. We are GOOD.
Dino Dentist|trex:i|mo>la>ha>sm|Put him under. Climb in. Tap about a bit. Then show him the result.|Sixty teeth and he flosses none of them.
Mud Bath|trike:b|cl>mu>bu>su|Make rain. Something grows in it. Never mind, wash it off. Now dry.|He went straight back in the mud. Of course he did.
Pack Leader|raptors:g|sw>cw>bn|Win the fight, wear the hat, feed the pack. That is management.|They have made you a coffee mug. It is a skull.
Thunder Lizard|bronto:b|li>um>he|That noise is his tummy. No, THAT is thunder. Bring cover, and then tell him he is a good boy.|He is a VERY good boy. The ground agrees.
Flower Power|plant:g|fw>sw>su>wa|Give it a friend. Now separate them, they are fighting. Now sun. Now water. Parenting again.|It bloomed. It smells of ham.
Cave Painting|bronto:g|fl>ca>sm|Light up the cave, draw a beast on the wall, then draw how it made you feel.|In ten thousand years someone will call this the first meme.
The Wheel, the Invention|trike:m|ha>cr>ar|Chip away at it. Now skip ahead a few thousand years. Now steer.|You have invented parking. They will never forgive you.
Missing Link|yeti|bn>sm>hs|He is shy. Leave something out, let him see your face, then offer him the spare room.|He pays rent in rocks. They are nice rocks.
Dino Stampede|trike:r|sh>ar>tr>ap|Block the front row. Point the rest the other way. Put something leafy in the road. Then treats for everyone who stopped.|Everyone stopped. Even the ones behind the ones who stopped.
Cretaceous Cruise|kraken:b|bo>su>fi>no|Launch it, find some weather, feed the sea monster, and put the band on.|Four stars. 'Nearly eaten, but the buffet was excellent.'
Pterrible Weather|ptero:b|li>cl>um>st|First the flash. Then the clouds. Then the cover. Then wish we had stayed home.|The P is silent. She is not.
Snow Day|yeti:b|sn>hs>cu>mo|Make it snow, get indoors, something hot, early night. The perfect day, step by step.|He has asked if you can do tomorrow as well.
Mushroom Forest|sporeCaps|bu>mu>sw|Do not breathe. Pick the red one with spots. Put it BACK, and defend yourself.|It was the wrong one. We are all slightly purple.
Tooth Fairy Overtime|trex:p|mo>ke>st|Wait till he sleeps, get the tooth out of its box, leave something shiny.|He left you a note. It says 'RAAAR', but politely.
Mother of Raptors|raptors:p|sh>fi>no>he|She has counted her eggs and it is one short. Defend, distract, soothe, apologize.|It was in your hat. IT WAS IN YOUR HAT.
Lava Surfing|volcano:r|sh>bo>sn|Heat proof. Now something to ride. Now brakes.|Ten out of ten. My cover is smoking.
Stone Soup|golem|ha>wa>fl>mu|Break up some stone, add water, heat, and if anyone has a mushroom it would really help.|It tastes of rock. They had seconds.
Bone Orchard|skeletons:b|tr>bn>mo|Plant a tree. Decorate it. Come back at night.|They grew! They GREW! Why did we do this?
Great White Hunter|cerberus|bn>sa>ic|Three heads. I will let you work this one out.|One wanted a bone, one wanted lunch and one wanted dessert. They each think they are your favorite.
Mammoth Task|mammoth:g|la>ap>no>sw|Climb aboard, dangle something crunchy in front, sing to keep him going, clear the path.|We crossed a continent. He wants to know what the apple was for.
Chicken Ancestor|trex:t|ar>he>tr>sa|He is going to be a chicken in sixty-five million years. Break it gently. Love, a nice perch, some lunch.|He took it well. He asked about the crossing-the-road thing.
Tyrant's Tea Party|trex:b|cu>ap>cw>no|Tea first. Something to nibble. Hats on. Music. He has been planning this for weeks.|His pinky was out. It was the only thing that reached.
Rex versus Robot|robot:r|sh>li>wa>ha|Nobody knows how a robot got here. Block it, overload it, drip on it, then finish the job.|The dinosaurs are clapping. It sounds like pat, pat, pat.
Ancient Alien|ufo:g|st>ar>bn>he|Signal them, land them, show them what we have got, make friends. This explains the pyramids.|They took notes. Wait. WAIT.
The Very Last Dinosaur|trex:r|fl>sa>he>mo|He outlived everybody. Make him a fire, make him lunch, sit with him, stay till he sleeps.|I am fine. I have something in my spine. Turn the page.`,
/* ---------------- the land of nonsense ---------------- */
`Toast of the Town|toaster|sa>cu>sm|The toaster is hungry, which is ironic. Feed him, water him, look pleased about it.|He popped with joy. We are finding crumbs in chapter three.
Lost Sock|sock|ar>he>hs|He has been looking for his other half. Show him the way, share the love, let them move in.|They match! They finally match!
Five More Minutes|clock|ha>mo>cu|We all know what to do with an alarm clock. Then back to bed. Then, fine, coffee.|He forgives you. He will forgive you again tomorrow at six.
Duck Season|duck|wa>bu>cw|He is a bath duck. Fill it up, make it bubbly, treat him like royalty.|Quack. That was a royal decree. We have to do it now.
Eat Your Greens|broccoli|sw>pi>sm|He is healthy and he will not stop talking about it. Defend yourself, offer him a slice, convert him.|He had one bite. He has unfollowed the salad.
Bear With Me|teddy|he>sw>no|His stitches are coming loose. Comfort him, snip the thread, hum something while it heals.|Good as new. He was never scared. YOU were scared.
Game Show|tv|st>pi>ke>cr|Name the prizes in the order I call them. Something shiny! Something cheesy! Something to open it! AND A NEW...|You WON! It is made of cardboard, but you WON!
Midnight Snack|fridge|mo>la>sa>ic|Wait until dark. The good stuff is on the top shelf. Main course. Then dessert.|The light goes off when you shut the door. He told me himself.
Hat Trick|sock:t|cw>ba>ca|A hat. A thing that floats. And whatever comes out of a hat. No, not a rabbit, I am allergic.|Ta-daaa. She did not want to come out of the hat. She lives there now.
The Mad Tea Party|clock:p|cu>no>ap>cw|Tea first. Then a little song. Then a bite of something crunchy. Then crown the guest of honor. It is always six o'clock.|It is still six o'clock. I love it here. Help.
Upside Down Cake|toaster:p|fl>ap>ha>ic|Preheat it, add fruit, drop it, serve with something cold so nobody notices.|It is right side up. We have failed at failing.
Duck Duck Boom|duck:r|sh>no>wa>mo|Do not make him angry. Too late. Block, soothe, splash, sleep.|He was angry because someone called him a goose.
Sock Puppet Theater|sock:p|hs>st>he>sk|Build the set, light it, do the love scene, then the sad ending.|Not a dry eye in the drawer.
Vegetable Rights|broccoli:p|sm>su>wa>cw|They want respect. Smile, let them have some light, a drink, and one of them wants to be king.|King Broccoli has banned forks.
Teddy Bears' Picnic|teddy:g|ar>sa>ap>no>um|If you go down to the woods today: find the way, lay out lunch, then fruit, a tune, and here comes the rain.|You were in for a big surprise. It was the rain.
Static|tv:s|la>li>cr|The picture has gone. Get on the roof, fix the lightning thing, then drive to a friend's house.|It was unplugged. It was unplugged the whole time.
Leftovers|fridge:t|sk>sw>sn|Something in here is alive. Read the label, defend the kitchen, turn the dial down.|It had a name and a little bed. We gave it a stern talking to.
House of Cards|clock:g|hs>he>cw>sh|Build it. Then play it: hearts, kings, and do not let anything blow on it.|It stood for four seconds. A record.
Cat Nap|cat:p|ca>su>bu>mo|A friend for the cat. A warm patch for the cats. A floaty toy. Everyone is asleep.|There is no room on the bed. There was never going to be.
The Great Bake Off-Off|toaster:g|ap>fl>cw>ic|Peel the fruit, light the oven, wear the chef's crown, then ruin it with a scoop.|Star baker! The judge is a duck, but it still counts.
Balloon Animals|teddy:p|ba>ca>bn>fi|Blow one up. Now twist it into something with whiskers. Now something a dog would bury. Now something with fins.|They have all floated off together. It was beautiful until the ceiling.
Alphabet Soup|fridge:b|ap>ba>ca>cu|It is alphabet soup and he only knows three letters. A is for. B is for. C is for. Then drink it.|He has asked what D is for. We ran.
Cloud Cuckoo Land|clock:b|cl>hs>no>ar|Start in the sky. Put a house in it. Something pops out and sings. Which way is down?|There is no down. That was a trick question. I am good at this.
Bouncy Castle|duck:p|hs>ba>sw|Take a house. Fill it with air. Whatever you do, do not bring anything sharp. I said DO NOT.|Pffffffffffffffft.
Musical Statues|teddy:b|no>sn>he>mo|Music on! Freeze! Oh, he moved. Tell him he is loved anyway. Then make it bedtime. That is the stillest he will ever be.|He is asleep. He has not moved in an hour. He wins.
Remote Control|tv:p|st>no>sk>ca|Channel one is astronomy. Channel two is music. Channel three is horror. Stop on the cat videos.|We have been watching for nine hours.
Pizza Delivery|broccoli:r|pi>cr>hs>ke|Order up. In the car. Find the house. They have locked the door and I can hear them hiding.|Thirty minutes or it is free. They tipped us in broccoli.
Snow Globe|sock:i|bu>hs>tr>sn|Start with the glass ball. Put a little house in it. And a little tree. Now shake.|There is a tiny wizard in there drawing a snow globe.
Fruit Salad|toaster:t|ap>tr>mu>sw|Something red and crunchy. Now show him where it grew. Now something spotty from underneath it. Now chop it all up.|It is one apple, a stick and a mushroom. It is barely a salad. He loves it.
Nightmare Fuel|clock:s|sh>st>sm>mo|It is under the bed. Protect yourself, put a light on, laugh at it. It hates that. Then sleep.|It was only a jumper on a chair. It was always a jumper on a chair.
Duck Pond Navy|duck:b|bo>cw>ar>fi>sh|Launch the fleet, appoint an admiral, set a course, feed the crew, brace for impact.|We were hit by a leaf. We lost good ducks.
Sandwich Artist|fridge:g|pi>ic>sa|It wants a cheesy slice. No, too flat. It wants something cold in a cone. No, too drippy. You know what comes next. This one is for you, wizard.|THAT is a sandwich. Nobody could ever mistake that for a boat.
Odd Sock Out|sock:s|sw>sn>fl>he|Cut his label off, he is cold, now he is hot, oh he just wants a cuddle.|Sock drama. Every single day.
Broccoli Forest|treant|tr>sw>fw>fl|That is a tree. That one is a vegetable. Check with something sharp. THAT is a tree. Now cook the other one.|It was broccoli all along. The flower is settling in nicely.
Breaking News|tv:r|li>car>sk>su|Storm hits town. Car stuck. Skeleton interviewed. And now over to the weather, which is lovely.|This has been the news. I was the news.
Tick Tock Croc|frog:s|ar>sh>fi>mo|It went that way. It came back. Give it something to chew. Now shhhh.|It swallowed the clock. Now it is never late.
Eat the Rainbow|broccoli:g|ap>su>ca>fi|Red one. Yellow one. Orange one. Blue one. Do not actually eat number three.|Number three has opinions about being called orange.
Bubble Bath|duck:g|wa>bu>du>mo|Run it, fill it, throw in the bath toy we do not have, so a boat will do, then early night.|He says the boat was a perfectly good duck.
Ghost in the Toaster|ghosts:g|sk>sa>su|It is haunted. Find out who he was. Give him his last meal. Now let the light in.|He was a baguette.
The Principal|clock:r|ap>st>sm>ke|Give teacher something shiny and red. Get your gold sticker. Look innocent. Now the bell. RUN.|You have been let out early. For good behavior. YOU.
Teddy's Revenge|teddy:s|sh>he>sa>mo|He remembers the washing machine. Hide, apologize, bribe, wait for him to drop off.|He has forgiven you. He has NOT forgiven the washing machine.
Weather Report|frogCloud|su>cl>um>li>sn|Sunny at first. Cloudy by noon. You will want a brolly. Thunder at tea time. And then, for some reason, snow.|And that is the weather. Back to you in the studio.
Car Wash|cleaner:b|cr>wa>bu>st|Drive in. Splash. Suds. Now make it twinkle.|You left the window open. I was on the back seat.
Cereal Killer|milkJug|um>cu>sw>sm|The milk is coming. Cover up, catch what you can, fight off the spoon, eat breakfast like nothing happened.|Snap. Crackle. Lawyers.
Moving Day|sock:g|hs>cr>la>ke>he|Old house. In the van. Up the steps. Find the thing for the door. Now, home is where the what is?|The kettle is on and the socks are in pairs. That is a home.
Monster Under the Bed|yeti:p|st>sa>he>no>mo|Light, so you can see him. Lunch, so he is not hungry. Love. Lullaby. Lights out.|He is more scared of you. Have you seen your drawings?
The Shopping List|fridge:p|fi>ap>pi>ic>fw|Fish. Fruit. Something flat and cheesy. Something frozen. And something nice for your mother.|You forgot the milk. You always forget the milk.
What the Duck|duck:s|qu>sh>cw>no>sa|He has asked three riddles. What has a face but no body? What guards but never sleeps? What do kings wear? Now sing and feed him.|QUACK. He says you are the chosen one. I did not choose you.
Channel Surfing|tv:g|bo>st>fi>sk>su|Surf's up. Space show. Nature show. Scary movie. Oh look, it is morning.|We have square eyes. You started with round ones.
The Dream Machine|clock:t|cl>hs>ca>cr>ba|I am going to describe a dream and you are going to draw it. A cloud. A house on the cloud. A cat in the house. The cat drives a car. The car floats away.|That was my dream. You got every bit of it. I think you might be the only one who listens.`
];
/* ---------------- the finale: level 51 of the old book, moved to the very last page ---------------- */
{ const last = LEVELS.pop(); Object.assign(last, { id: 301, who: 'king', steps: [['shield'], ['star', 'sun'], ['flower'], ['sandwich', 'pizza', 'apple', 'icecream'], ['note'], ['heart']], say: 'The Dark Sorcerer sent out fifty party invitations. Nobody came. Block his curse, put some light on, bring flowers, bring food, sing to him, and then tell him what he is waiting to hear.', won: ['Happy birthday', 'He is not so bad. He is having cake with everyone you saved, all three hundred of them. And you? You turned out not to be such a bad wizard.'] });
  const BAD = { qu: 'mo', du: 'bo', car: 'cr' }, TITLES = ['Nailed it', 'Would you look at that', 'Magic!', 'You did it', 'Problem solved', 'Not bad, wizard', 'Boom', 'Textbook', 'Flawless-ish', 'Well, well, well', 'Take a bow', 'Chapter closed', 'Case closed', 'Who knew?', 'Ta-da', 'Against all odds', 'I doubted you', 'Tidy work'];
  TEXT.forEach((block, a) => block.trim().split('\n').forEach((line, i) => { const [t, foe, sp, say, won] = line.split('|'), [f, tint] = foe.split(':'), A = AREAS[a + 1], id = A.from + i;
    LEVELS.push({ id, t, foe: f, v: tint, area: a + 1, i, bio: A.w[(i * 7 + (i / 6 | 0)) % A.w.length], shade: ['', '', 'dusk', '', 'night', ''][(i * 5 + a) % 6], who: A.f[(i * 3 + (i / 4 | 0)) % A.f.length], atk: FOE_ATK[f] || 'rocks', steps: sp.split('>').map(s => s.split('/').map(k => ABBR[BAD[k] || k])), say, won: [TITLES[(i * 11 + a * 5) % TITLES.length], won] }); }));
  LEVELS.push(last); }
/* ---------------- running order ---------------- the levels were written in one order and are played in another, so that you never cast the same spell in two levels in a row. key: the place it was written in */
const ORDER = [1, 2, 3, 4, 5, 6, 10, 7, 9, 12, 8, 13, 14, 15, 20, 17, 16, 11, 18, 19, 22, 21, 23, 26, 25, 24, 30, 27, 29, 31, 28, 33, 35, 34, 36, 37, 32, 38, 43, 40, 41, 42, 39, 48, 45, 47, 44, 46, 49, 50, 51, 52, 53, 59, 55, 54, 56, 57, 58, 60, 61, 72, 68, 67, 65, 64, 63, 62, 71, 70, 73, 66, 69, 74, 75, 83, 85, 86, 82, 80, 76, 77, 81, 79, 78, 92, 89, 90, 91, 88, 84, 96, 93, 87, 95, 94, 98, 97, 99, 100, 101, 104, 109, 103, 105, 102, 107, 106, 112, 110, 111, 115, 113, 108, 116, 114, 117, 123, 119, 129, 124, 125, 118, 121, 126, 128, 127, 122, 120, 130, 131, 132, 134, 133, 137, 136, 140, 138, 139, 147, 145, 142, 143, 135, 146, 141, 144, 148, 149, 150, 151, 153, 157, 154, 152, 160, 158, 159, 164, 163, 155, 161, 156, 162, 166, 167, 165, 169, 179, 170, 172, 171, 182, 177, 175, 168, 174, 178, 190, 180, 176, 188, 173, 186, 192, 183, 184, 181, 191, 185, 189, 187, 193, 194, 197, 195, 196, 198, 199, 200, 201, 202, 204, 205, 213, 211, 207, 219, 208, 210, 206, 203, 209, 214, 223, 215, 228, 226, 212, 218, 217, 222, 225, 221, 216, 235, 220, 231, 239, 227, 224, 229, 244, 234, 237, 230, 240, 243, 232, 236, 233, 246, 238, 241, 247, 242, 249, 245, 248, 250, 251, 254, 256, 253, 259, 255, 262, 261, 252, 264, 257, 258, 271, 268, 265, 267, 266, 269, 263, 260, 278, 280, 270, 274, 276, 286, 284, 272, 285, 275, 281, 282, 279, 273, 291, 293, 287, 294, 289, 277, 288, 299, 283, 290, 298, 292, 295, 297, 296, 300];
LEVELS.forEach(l => { l.key = l.id; });
if (ORDER.length) { const by = {}; for (const l of LEVELS) by[l.key] = l; LEVELS.splice(0, 300, ...ORDER.map(k => by[k])); LEVELS.forEach((l, i) => { l.id = i + 1; if (l.area) l.i = i % 50; }); LEVELS[300].i = undefined; }
/* ---------------- every level gets the same fields ---------------- */
const TINTS = { g: ['#ffc83d', .4], i: ['#a8e0ff', .5], t: ['#7be04a', .38], s: ['#2a1a66', .55], r: ['#e0402e', .4], p: ['#ff7fd0', .4], b: ['#3f7fe0', .4], m: ['#9aa6b8', .6] };
const WIN = { shield: '', umbrella: '', bubble: '', flame: 'melt', water: 'gone', lightning: 'smash', heart: 'happy', star: 'gone', cloud: 'sleep', key: 'open', ladder: 'open', moon: 'sleep', sun: 'gone', snowflake: 'freeze', fish: 'happy', flower: 'happy', note: 'happy', boat: 'flee', hammer: 'smash', sword: 'smash', skull: 'flee', arrow: 'flee', house: 'happy', car: 'flee' };
const FIXED = { eel: 'happy', sub: 'happy', clam: 'open', rocket: 'open', robot: 'open', train: 'happy', phoenix: 'open', hatchling: 'open', treant: 'happy', whale: 'happy', plant: 'happy', bronto: 'happy', volcano: 'open', teddy: 'happy', sock: 'happy', duck: 'happy', computer: 'happy', trex: 'happy', ghosts: 'gone', skeletons: 'happy', cat: 'happy' };
LEVELS.forEach(l => {
  l.area = l.area ?? (l.id === 301 ? 6 : 0); l.i = l.i ?? (l.id - 1) % 50; l.steps = l.steps || [l.ok]; l.chain = l.area > 0; l.boss = l.id % 10 === 0 || l.id === 301; if (l.v) l.tint = TINTS[l.v]; if (!l.chain) { l.mods = []; return; }
  const n = l.steps.length, end = l.steps[n - 1][0], u = l.i / 49; l.win = WIN[end] === undefined ? 'happy' : FIXED[l.foe] && !['moon', 'snowflake', 'boat', 'cloud'].includes(end) ? FIXED[l.foe] : WIN[end]; if (end === 'boat') l.where = 'ride';
  // how it creeps up: hearts, clocks and awkward paper
  const m = []; if (l.area === 1) { if (l.i % 10 === 6 && l.i > 10) m.push('sway'); } if (l.area === 2) { if (l.i % 3 === 0) m.push('clock'); if (l.i % 10 === 7) m.push('ink'); } if (l.area === 3) { if (l.i % 2) m.push('clock'); if (l.i % 5 === 2) m.push('sway'); if (l.i % 7 === 4) m.push('mirror'); } if (l.area === 4) { if (l.i % 3) m.push('clock'); if (l.i % 5 === 1) m.push('fade'); if (l.i % 6 === 3) m.push('ink'); if (l.i % 9 === 5) m.push('picky'); } if (l.area === 5) { m.push(['fade', 'mirror', 'sway', 'ink', 'picky'][l.i % 5]); if (l.i > 9) m.push('clock'); if (l.i > 34 && l.i % 3 === 0) m.push(['mirror', 'fade', 'picky'][l.i / 3 % 3 | 0]); } if (l.id === 301) m.push('clock');
  l.mods = [...new Set(m)]; l.time = Math.round([0, 0, 34, 31, 28, 27, 30][l.area] - 7 * u);
});
const MODS = { clock: ['Beat the clock', 'There is a clock on this one. No pressure. Some pressure.'], ink: ['Low ink', 'I am nearly out of ink, so make every line count.'], sway: ['Wobbly paper', 'The paper will not hold still. Neither will my stomach.'], mirror: ['Mirror paper', 'This page is back to front. Left is right. Good luck.'], fade: ['Vanishing ink', 'The ink disappears as you draw. Remember where you were.'], picky: ['Fussy spellbook', 'I am feeling fussy. Neat drawings only on this page.'] };
const byId = id => LEVELS.find(l => l.id === id);

/* ================= more of the spellbook's mouth ================= */
Object.assign(NAMES, { sandwich: 'sandwich', pizza: 'pizza', house: 'house', tree: 'tree', cat: 'cat', smiley: 'smiley face', car: 'car', mushroom: 'mushroom', apple: 'apple', cup: 'cup of tea', crown: 'crown', skull: 'skull', balloon: 'balloon', icecream: 'ice cream', bone: 'bone', arrow: 'arrow' });
Object.assign(WRONG, {
  sandwich: [['A sandwich', 'That is not a boat. I know the difference now. I have been to classes.'], ['Lunch break', 'In a crisis, you made a sandwich. You and I are going to get along.'], ['Bread-y or not', 'It was delicious and it changed nothing.']], pizza: [['Extra cheese', 'It arrived in under thirty minutes. The rescue did not.'], ['A slice of help', 'Very small slice. Mostly crust.']], house: [['Home sweet home', 'Lovely. Two bedrooms, one disaster.'], ['Property ladder', 'You built a house in a danger zone. Bold investment.']], tree: [['Knock on wood', 'You planted a tree. Help will be here in forty years.'], ['Leaf it out', 'It is a nice tree. It is just standing there. Like us.']], cat: [['Meow', 'You summoned a cat. It looked at the problem. It left.'], ['Cat-astrophe', 'It is sitting on me now. I cannot turn my pages.']], smiley: [['Good vibes only', 'You smiled at it. It smiled back. It has more teeth.'], ['Have a nice day', 'We were not going to anyway, but thank you.']], car: [['Beep beep', 'You brought a getaway car. Nobody can drive.'], ['No parking', 'You got a ticket. From WHO? We are in a fantasy realm!']],
  mushroom: [['Fun guy', 'I am contractually required to make that joke. I am so sorry.'], ['Not mushroom left', 'It grew. That was it. That was the spell.']], apple: [['How do you like them', 'It bounced off. It is bruised. So is my confidence in you.'], ['One a day', 'It keeps doctors away, not this.']], cup: [['Tea, anyone?', 'Very civilized. We will die hydrated.'], ['Storm in a', 'You offered the danger a hot drink. It has asked for sugar.']], crown: [['Your Majesty', 'You crowned the problem. Now it is in charge.'], ['Royal mess', 'Heavy is the head that wears it. Useless, too.']], skull: [['Edgy', 'A skull. Are you all right? Do you want to talk?'], ['Bad to the bone', 'That is more of a threat than a spell.']], balloon: [['Up, up and no', 'It floated away. I wanted to go with it.'], ['Party time', 'You brought a balloon to a fight. Pop.']], icecream: [['Brain freeze', 'It melted. I licked my own pages. I am not proud.'], ['Two scoops', 'Double the scoops, half the plan.']], bone: [['Fetch', 'Somewhere, a dog is very confused.'], ['Humerus', 'It was the funny bone. Ha. No? Fine.']], arrow: [['That way', 'You pointed. We all looked. There was nothing there.'], ['Point taken', 'You have correctly identified where the problem is.']]
});
Object.assign(TALK, {
  silly: ['{A}! I know that one! I have been studying.', "That's {a}. I would bet my cover on it.", '{A}? In THIS economy?', "I'm sorry, did you just draw {a}? I love you."],
  step: ['Yes! What else?', 'That worked. Keep going.', 'Good. Next.', "Ha! It didn't expect that.", 'One down. Do not get cocky.', "Ooh, that's done something.", 'Lovely. Now the next bit.', 'I am turning the page. Keep up.'],
  ouch: ['Ow. That cost a heart.', 'It did not like that. Minus one heart.', "Nope. And it's cross now.", 'Wrong page! Minus one heart.'], slow: ['Too slow! I have seen glaciers with more urgency.', 'Time! Pencils down. Well, wands.', 'It got bored of waiting and hit you.'], dead: ['Out of hearts', 'That went badly', 'Back to page one', 'We regret to inform you'], messy: ["Right spell, but I'm being fussy today. Neater, please.", 'I can tell what it is. I just do not approve of it. Again, tidier.'],
  taught: ['Got it. I will remember that one is {a}.', 'Ohhh, {a}. In my defense... no, I have no defense. Noted.', 'Writing that down. {A}. I will not get it wrong twice. Probably.'], streak: ['{k} perfect in a row! Who ARE you?', "That's {k} perfect. I'm putting it on the fridge.", '{k} in a row. My other wizard never did that. He is a toad now.'],
  fate: ['That is going to leave a mark.', 'Somewhere, a violin is playing.', 'I have seen soup with better survival instincts.', 'We will need a mop.', 'They were so young. They were not, but still.', 'I felt that, and I am made of paper.', 'On the plus side, that was very funny.', "Let's agree that never happened.", 'I am adding that to the chapter called Regrets.', 'Nobody tell their mother.']
});
const RIDDLE = { shield: 'Every knight has one on his arm.', sword: 'Long, sharp and it goes en garde.', flame: 'It dances on a candle.', water: 'A single drop will do.', lightning: 'Zig, zag, boom.', heart: 'It beats, and it goes on valentines.', star: 'Five points and it twinkles.', bubble: 'Round, thin and one poke from gone.', cloud: 'Fluffy, and it holds the rain.', umbrella: 'It goes fwoop when it is wet out.', key: 'It turns in a lock.', ladder: 'Two rails and a lot of rungs.', moon: 'It is up at night, shaped like a smile on its side.', sun: 'A circle with rays all round.', snowflake: 'Six arms and no two the same.', fish: 'It has fins and a tail like a triangle.', flower: 'Petals round a middle, on a stem.', note: 'You read it, then you sing it.', boat: 'A hull, a mast and a sail.', hammer: 'It has a head and it hits nails with it.', sandwich: 'Bread. Stuff. Bread.', pizza: 'A cheesy triangle with circles on.', house: 'A box with a triangle on top, and a door.', tree: 'A trunk with a big fluffy top.', cat: 'Two pointy ears and whiskers.', smiley: 'A circle that is pleased to see you.', car: 'Two wheels (that you can see) and a windscreen.', mushroom: 'A spotty dome on a fat stalk.', apple: 'Round, red, with a leaf on top.', cup: 'It has a handle and it steams.', crown: 'Three points, and you wear it if you are king.', skull: 'It is under your face right now.', balloon: 'Round, on a string.', icecream: 'A cone with scoops.', bone: 'Dogs bury it.', arrow: 'It points.' };
/* the voices you can unlock: they rewrite everything the spellbook says */
const swap = l => s => l.reduce((t, [a, b]) => t.replace(a, b), s);
// how the spellbook talks: [openers, closers, word swaps]. Each area has its own way of talking (AREA_VOICE), so it always suits the scene.
const VOICES = {
  classic: [[], [], s => s],
  storybook: [['Once upon a time, just now: ', 'Hark! ', 'Gadzooks. ', 'By my binding! ', 'It is written: '], [' The end. Not really.', ' So say the runes.', ' Turn the page, quickly.', ' A bard will sing about this, badly.'], s => s],
  sea: [['Glub. ', 'Bubble, bubble. ', 'Ahem, water in my pages. ', 'Listen closely, sound is funny down here. '], [' Glub.', ' My ink is running.', ' Mind the barnacles.', ' I am soaked to the spine.'], s => s],
  cowboy: [['Well, shoot. ', 'Howdy. ', 'I reckon... ', 'Dag nabbit. ', 'Hold your horses. '], [' Yeehaw.', ' Pardner.', ' Dust off your boots.', ' This page ain\'t big enough.'], swap([[/ing\b/g, "in'"], [/\beveryone\b/g, "y'all"], [/\bvery\b/g, 'mighty'], [/\bis not\b|\bam not\b|\bare not\b|\bisn't\b/g, "ain't"]])],
  robot: [['BEEP. ', 'PROCESSING. ', 'BOOP. ', 'STATEMENT: ', 'SCANNING. '], [' HA. HA.', ' END OF JOKE.', ' OXYGEN IS FINE. PROBABLY.', ' HUMOR MODULE: OVERHEATING.'], swap([[/'m\b/g, ' AM'], [/n't\b/g, ' NOT'], [/'re\b/g, ' ARE'], [/!/g, '.'], [/\b(love|happy|friend|cry)\b/g, m => m.toUpperCase() + ' (ERROR)']])],
  caveman: [['Ooga. ', 'Ugh. ', 'Me big smart book. ', 'Grunt. ', 'Hm. Book think. '], [' Ug.', ' Book need nap.', ' Bonk.', ' Now invent snack.', ' Book was rock once.'], swap([[/\bI am\b|\bI'm\b/g, 'Me am'], [/\bI have\b/g, 'Me have'], [/\bI\b/g, 'Me'], [/\bmy\b/g, 'me'], [/\bvery\b/g, 'big big'], [/\bdo not\b|\bdon't\b/g, 'no'], [/\bdid not\b|\bdidn't\b/g, 'no did']])],
  nonsense: [['Wibble! ', 'Pudding. Sorry, where was I? ', 'Quack. I mean: ', 'As my teapot says: ', 'Good Tuesday! '], [' Also, spoons.', ' My left page is a duck.', ' Mind the custard.', ' Bless you, ceiling.', ' Banana.'], s => s]
};
const AREA_VOICE = ['storybook', 'sea', 'cowboy', 'robot', 'caveman', 'nonsense', 'storybook'];
// clear = just the word swaps, for puzzles and hints that must stay easy to follow
const speak = (k, s, clear) => { const [a, z, f] = VOICES[k], r = Math.random(); s = f(s); return clear || s.length > 190 ? s : (r < .42 && a.length ? pick(a) : '') + s + (r > .72 && z.length ? pick(z) : ''); };
