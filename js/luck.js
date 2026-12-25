// Lucky accidents: wrong spells that save the day anyway. Three for every villain: thing | what happens | title | line
// {p} is the one being saved, {w} the place. An accident never counts where that thing is already a proper answer.
const LUCKY = {
dragon: `piano|smash|Dropped a key|You wanted a spell. You got a piano. So did the dragon, from about forty feet.
fire hydrant|flee|Hydrant 1, dragon 0|It went off like a fountain. The dragon has never been so wet or so insulted.
hot tub|sleep|Bubbles on|The dragon climbed in, lit it from below, and fell asleep with a flannel on its face.`,
frostGiant: `hot tub|melt|Room for one more|He got in with a happy sigh. There is less of him now. There is a lot more hot tub.
sweater|happy|It fits!|He was only ever cold. He is showing everyone the sleeves.
toaster|melt|Lightly browned|He warmed his hands on it. Then his arms. Then there was a puddle and two slices.`,
ghosts: `washing machine|gone|Whites only|They thought it was a slide. They came out clean, folded and two sizes smaller.
bed|sleep|Sheets, back where they belong|It turns out a ghost is only a sheet that got lost.
trombone|flee|Wah wah wahhh|They floated in for a scare and got a sad trombone. Nobody can be spooky after that.`,
jail: `elephant|open|It sat down|The elephant leaned on the door for a rest. It is not a door now.
bulldozer|open|Wide open|It took off the padlock. And the door. And most of the wall. {P} walked out through the gap.
drill|open|Bzzzzt|It drilled straight through the lock, then hung a nice picture on the way out.`,
house: `elephant|gone|What a trunk|It drank the pond, looked at the fire, and sneezed. Fire out. Granny soaked. Everyone happy.
whale|gone|Thar she blows|It had one good spout in it and it used it well.
washing machine|gone|Spin cycle|It burst. For once that was exactly what we needed.`,
frog: `microphone|happy|Ribbit, ribbit, thank you|He forgot all about lunch. He has a set at the pond on Fridays now.
mirror|happy|Hello, handsome|He saw a king in it. He kissed the glass. He is very happy together.
ceiling fan|happy|Whee!|He stuck his tongue to it and went round nine times. Best day of his life.`,
tower: `giraffe|open|Neck and neck|She slid down it like a banister. The giraffe pretended not to notice.
elephant|open|Trunk call|It put its trunk up to the window and she used it as a slide.
sweater|open|It unraveled|She pulled one loose thread, and then just kept climbing down it.`,
volcano: `toilet|stone|Flushed|One pull of the chain and the lava went down with a gurgle. Please wash your hands.
hot tub|stone|Under new management|It is a spa now. The lava charges by the hour and has gone all soft and rocky.
penguin|stone|Cool customers|It called nine hundred friends. They all stood on it. It is a very small ice rink.`,
angrySun: `eyeglasses|happy|So shady|It put them on and suddenly felt far too cool to be angry.
popsicle|sleep|Brain freeze|It ate it in one bite, went cross-eyed, and had to lie down behind a hill.
fan|sleep|Lovely breeze|Nobody had ever cooled the sun down before. It nodded off at once.`,
troll: `goat|flee|Not again|He has a history with goats and bridges. He did not wait to hear the clip-clop.
toothbrush|happy|Two minutes, twice a day|He had been grumpy because of a tooth. He is minty now, and he waved us across.
skateboard|flee|Toll-free|He stepped on it. He is three kingdoms away and still picking up speed.`,
vampire: `pizza|flee|Extra garlic|You did not mention the garlic bread. Neither did he. He just screamed and left.
toothbrush|happy|Flossed|He is so pleased with his fangs that he is only smiling at people now.
alarm clock|flee|Is that the time?|It went off. He thought it was morning. He forgot his cape.`,
frogCloud: `trumpet|flee|Toot|It played one note and every frog hopped off to find out who said that.
vacuum cleaner|gone|All clear|It sucked up one entire cloud. It is purring. It is also ribbiting.
fan|flee|Gone with the wind|The cloud is over the next kingdom now. They have been told to expect frogs.`,
kraken: `yarn|happy|Eight sleeves|It has the arms for knitting and it never knew. Everyone is getting a scarf.
drums|happy|Solo!|Eight arms. One drum kit. It joined a band and forgot what it was cross about.
wristwatch|flee|Tick tock|It put on eight of them, saw that it was late in eight different ways, and dashed off.`,
ogre: `sheep|sleep|One...|He started counting it. There was only one. He was asleep before he finished.
spreadsheet|sleep|Column A|I read it out loud. We lost him at the second row. I nearly went too.
bathtub|sleep|Ahhhh|Hot water, one candle, no visitors. He is snoring bubbles.`,
sadGiant: `penguin|happy|It fell over|He laughed so hard that he forgot to cry. The penguin did it again, on purpose.
underwear|happy|On his head|He put it on as a hat. He looked at us. We all lost it.
bucket|happy|Cried out|It filled up, he saw his reflection in it, and it looked so silly that he giggled.`,
bee: `perfume|flee|Pfft|It was called Midnight Badger. She has moved to another garden.
traffic light|stone|Red means stop|She stopped in mid air. She is very law abiding. It is never going to go green.
sweater|happy|Black and yellow|It was stripy. She thinks it is a very big, very quiet, very polite husband.`,
skeletons: `dog|flee|Good boy|The dog saw two hundred and six bones walking about. It was the best day of its life. Not theirs.
milk|happy|Strong bones|They had been so cross because they ached. They feel marvelous. They are doing cartwheels.
skateboard|smash|Rattled|He stepped on it. He is in the graveyard, the swamp, and parts of Belgium.`,
golem: `leaf|smash|It tickled|It landed on his nose. He held it in. He held it in. ACHOO. Gravel.
ant|happy|Finally, company|He had not had a visitor in a thousand years. They are playing cards.
bathtub|smash|Soaked|He got in. It turns out he was mostly mud.`,
mummy: `dog|gone|Walkies|It grabbed a loose end and ran for the park. There is not much left. There is some sand.
toilet paper|happy|A fresh roll|New bandages! Three thousand years in the same outfit and you noticed.
cat|happy|All hail|He is Egyptian. It is a cat. He bowed, and we walked out behind him.`,
spider: `yarn|happy|Ooh|She stopped the attack to ask what ply it was. She has the most beautiful knitting basket.
rollerskates|flee|Eight wheels too few|She put them on. All eight legs went eight different ways.
mirror|flee|EEK|She saw a spider in it and screamed the place down.`,
angler: `eyeglasses|happy|Much better|All this time it was not angry. It was squinting.
power outlet|sleep|Fully charged|It plugged itself in for the night. Its light went green.
mosquito|flee|Bzzt|It chased its own light, which chased the mosquito, which chased its light. They are miles off.`,
archers: `apple|happy|On whose head?|They stopped the war to take turns. {P} is holding very, very still.
magnet|happy|Point taken|Every arrow went straight to it. They have asked very nicely for them back.
hedgehog|flee|Outgunned|They saw something that size with that many arrows in it, and it was not even bothered.`,
werewolf: `baseball|flee|Fetch!|He tried so hard not to. His leg twitched. He was gone before it landed.
scissors|happy|Just a trim|One wash and set later, he is the best looking thing in {w}.
squirrel|flee|SQUIRREL|He is a very fierce monster of the night, and also, squirrel.`,
thorns: `goat|gone|Lunch|The goat ate the thorns. It ate the insults. It is looking at the gate now.
cow|gone|Moo|She worked along the hedge from left to right. It ran out of things to say near the end.
paintbrush|happy|A bit of red|You did her petals. She has never felt so pretty. She said something NICE. I wrote it down.`,
robot: `computer|sleep|Updating: 1%|It connected. It started an update. It will be done in about four hundred years.
rain|stone|Rust in peace|One light shower and it seized up solid, in the middle of a rather good threat.
paper clip|smash|It fell in|One small paper clip dropped into the works. Clonk. Whirr. Spoing. Everything.`,
nest: `whale|open|Special delivery|One spout, straight up, with a very small passenger on top. Right in the nest.
giraffe|open|Going up|The chick hopped on its head and just stepped off at the top.
kangaroo|open|Boing|It took three practice hops, then popped the little one home like a letter.`,
lighthouse: `angel|open|Halo there|She only came to say hello. The glow did the rest.
television|open|Now showing|The ships steered in by the late film. They have asked what is on tomorrow.
volcano|open|That will do it|Bit much. Very bright, though. No ship is going to miss that.`,
medusa: `hair dryer|happy|A proper blow dry|The snakes have never had so much volume. All of them say thank you.
hat|stone|Lights out|She put it on, it slid down over her eyes, and she caught her own reflection taking it off.
mouse|flee|Dinner time|Every snake on her head went after it at once. She had to go too.`,
imps: `popcorn|happy|Pop pop pop|They are made of fire. It is popcorn. They have not looked up since.
elephant|gone|Achoo|One trunkful, nine imps, a lot of steam.
chili pepper|flee|Too hot|They dared each other. They all did it at once. Even fire has its limits.`,
unicorn: `donut|happy|Ring toss|It landed on the horn. Perfect fit. It is pretending it does not love it.
rainbow|happy|Its good side|It stood in front of it for an hour. "Did you get the light?" We got the light.
camera|happy|Work it|It will not stop posing. We walked right past.`,
cerberus: `cat|flee|Three opinions|Head one chased it left. Head two chased it right. Head three is chasing the tail.
tennis racquet|flee|Three heads, one ball|They want you to throw it. THROW IT. They went before you even let go.
mailbox|flee|Post!|Somebody, somewhere, is delivering a letter. They simply had to go and bark at that.`,
sandworm: `fishing rod|flee|Got one!|You hooked it. It towed us out of the sand, half a mile, and then got embarrassed.
hot air balloon|open|Up and out|{P} held on to the basket. The sand let go. So did a shoe.
beach|happy|Its own towel|It has a bucket, a spade and a small flag. It is not hungry, it is on holiday.`,
flood: `whale|open|Taxi|It gave everyone a lift. The goat had the window seat.
bathtub|open|Pull the plug|You drew it with a plug hole. Glug, glug, glug. The whole flood went down it.
giraffe|open|Top deck|It stood there, chin above the water, with an entire farm holding on.`,
cat: `flashlight|flee|The red dot|It went up a wall, across the roof, and over the horizon. It nearly had it.
picture frame|happy|Knocked it off|It pushed it off the shelf, slowly, while looking at us. It is content now.
skyscraper|sleep|If it fits|It climbed on top, turned round three times and went to sleep on nine offices.`,
yeti: `sweater|happy|Hand knitted|It cried a little. Nobody had ever measured it before.
hair dryer|happy|Fluffy|It is twice the size and completely spherical. It keeps stroking its own arms.
snowman|happy|A friend!|It has introduced itself. It has been talking for an hour. It says he is a good listener.`,
darkEyes: `eyeglasses|happy|There, there|It put them on. "Oh! I thought YOU were the monster." We all had a laugh.
carrot|gone|It can see now|It looked around the cave, saw where it had been living, and moved out.
television|happy|Shh, it is starting|It only wanted something to look at. It has the good end of the sofa.`,
doorFace: `door|happy|Well, hello|It has never met another door. They are leaning on each other. It swung wide open.
bell|open|Ding dong|It opened to see who it was. It is a door. It could not help it.
feather|open|Tickled|It laughed so hard that it came off the latch.`,
blackKnight: `horse|flee|High horse|He got on it backwards. We can still hear him giving orders, faintly.
magnet|stone|Clang|He is stuck to it from head to foot. He says it is only a flesh wound.
squirrel|flee|In the armor|It ran up the leg. He did a sort of dance all the way to the coast.`,
ghostShip: `parrot|flee|It knows|It told them who had the map. They have gone off to have the argument somewhere else.
anchor|gone|Down they went|You gave a ghost ship a real anchor. It held. The ship did not.
lighthouse|flee|Mind the rocks|They steered away from it, very politely, and straight off the page.`,
slime: `spoon|gone|Wibble|{P} was a bit peckish. It is lime flavor. There is some left if you want it.
hair dryer|stone|Set firm|It dried him from the outside in. He is a lovely paperweight.
bucket|happy|He fits!|He poured himself in and got comfortable. He has never had his own room before.`,
milkJug: `cookie|happy|Dunk|It stopped pouring at once. This is what it was always for.
cat|gone|Lap lap lap|It started at one end and stopped at the other. It needs a lie down.
cow|happy|Mum?|They ran to each other in slow motion. I am not crying, I am damp.`,
treant: `squirrel|happy|Just there|It scratched the one spot he has not been able to reach since 1604.
bird|happy|Moved in|It built a nest in his eyebrow. He is trying so hard not to move.
toilet|happy|Flush|Turns out he drinks from anywhere. He asked us not to tell the other trees.`,
hatchling: `frying pan|open|Sizzle|It warmed up in there and hatched on the spot. Nobody mention omelettes.
chicken|open|Broody|She sat on it, looked at us, and dared us to say something. It hatched in a minute.
volcano|open|Extra crispy|A dragon egg on a volcano. That is just how you are supposed to do it.`,
owl: `camouflage|sleep|Lights off|You covered the whole sky with it. He cannot see the sun. Night night.
spreadsheet|sleep|Zzzz|He is wise. He read every row. It was too much, even for him.
umbrella|sleep|Shade|He popped it up over his face, said "finally," and was gone.`,
sporeCaps: `vacuum cleaner|flee|Spore loser|It took the spores, the dust, and one very surprised small mushroom.
pig|gone|Truffle hunter|It has a nose for this sort of thing. It also has a mouth for it.
fan|flee|Blown away|Straight back in their faces. They are the ones sneezing now.`,
meteors: `baseball bat|gone|Home run|{P} swung with both eyes shut. It is on its way back to space.
frying pan|gone|BONG|Return to sender. My ears are ringing, and I do not have ears.
basketball|happy|Nothing but net|The meteor wanted to play too. They are on first name terms.`,
brokenBridge: `giraffe|open|Neck across|It lay down over the gap. {P} walked across and said thank you at the ears.
crocodile|open|Mind the teeth|It stretched out and let everybody over. It counted them. Twice.
piano|open|A flat, B sharp|It wedged itself in the gap. Every step across plays a lovely tune.`,
banshee: `headphones|happy|Oh. OH.|She heard herself for the first time. She has apologized to everyone.
lollipop|sleep|Mmf|You cannot wail with one of those in. It went quiet, then she nodded off.
megaphone|flee|Too loud|For once in her life, somebody was louder. She did not care for it.`,
phoenix: `chili pepper|happy|One bite|WHOOSH. It hiccuped flames, then lit up all over. It wants another.
toaster|happy|Pop!|It climbed in cold and came out as a phoenix. Four minutes, setting five.
cake|happy|Make a wish|It leaned over to blow out the candles and caught fire instead. It is delighted.`,
shark: `toothbrush|happy|All three rows|It took an hour and a half, and he has never smiled like that before.
submarine|happy|New girlfriend|He thinks it is another shark. He is showing her his fins.
snorkel|flee|Panic|He put it on and realized that he had been underwater the ENTIRE time.`,
crab: `pants|happy|Eight legs, no complaints|He has never had anything to put things in before. He is showing us the pockets.
scissors|flee|Snip off|He saw the size of those claws and scuttled away. Sideways, obviously.
soccer ball|happy|Up front|He dribbles beautifully. He can only go left, but he is very good at it.`,
eel: `toaster|happy|Breakfast|He was the plug it needed. He has a job now. He is so proud.
light bulb|happy|Bright idea|He held it, and it lit up. He is reading his first book. It is me!
sock|sleep|So cozy|He slid in and it was the right size exactly. He is not coming out.`,
clam: `lipstick|happy|Mwah|She opened up to put it on, saw herself, and has been smiling ever since.
pillow|sleep|Tucked in|A pearl AND a pillow. She sighed and shut for the night.
nose|happy|Got yours|You put a nose on her. She laughed so hard that she opened.`,
jelly: `peanut|happy|Peanut butter and|He has found the other half. Somebody get some bread.
umbrella|happy|Twinsies|He thinks it is his cousin. They are bobbing off together.
spoon|flee|Wobble|He is a jelly. That is a spoon. He did not hang about to discuss it.`,
puffer: `needle|flee|Pffffffft|He went past us four times, making a noise that I will not put in writing.
balloon|happy|Finally|Somebody who understands him. They are being round together.
pillow|sleep|Pillow talk|He puffed up, it puffed up, and they both sank slowly to the bottom.`,
sub: `whale|flee|It is in love|It has been following the submarine and singing. The submarine has asked for directions home.
octopus|happy|Eight buttons at once|It pressed all of them. One was "make friends".
door|gone|Knock knock|Somebody opened it. On a submarine. Glug.`,
whale: `feather|happy|ACHOO|It sneezed us out, the boat out, and a piano that had been in there since spring.
microphone|happy|Whale song|It has been waiting its whole life for an open mic night. Eleven minutes, one note.
bus|flee|Room for all|It thought it was a small yellow whale, all on its own, and went to see it home.`,
bandit: `moustache|happy|Under the bandana|Another one, on top of the one he had. He is far too handsome for crime now.
cactus|flee|Do not sit|He leaned back to look cool. He is not looking cool. He is looking for tweezers.
banana|flee|Slip up|He went for his holster and drew a banana. He was too embarrassed to stay.`,
cactusMan: `sweater|happy|Inside out|He put it on and now all the spikes are on the inside. He says it is worth it.
bird|happy|Mind the spikes|It landed on his arm and stayed. Nobody has ever stayed.
hedgehog|happy|Same|They looked at each other for a long time. Then a very, very careful hug.`,
train: `cow|stone|On the line|She will not move. She has never moved. The train has stopped to think about its life.
traffic light|stone|Red|It is a very well behaved train. It is going to be there for some time.
leaf|stone|Leaves on the line|One leaf. One! All services are cancelled until spring.`,
bull: `t-shirt|happy|It was green|He was only ever angry about the red one. Nobody ever asked him.
vase|happy|Careful|He is a bull. It is china. He is holding it so gently. He has something to prove.
rocking horse|happy|Yee-haw|He got on. He is going nowhere, at speed, and he has never felt so free.`,
vulture: `snail|sleep|Any minute now|He is waiting for it to stop moving. He cannot tell if it has. He dozed off.
hair dryer|happy|A new do|Nobody has ever styled those three hairs before. He keeps touching them.
hot dog|flee|To go|He grabbed it and went. He is a simple bird.`,
snake: `garden hose|happy|Pleased to meet you|He has been chatting to it for an hour. He says it is a great listener.
belt|flee|Is that... Dad?|He took one look and left town without his hat.
flip flops|happy|One day|He cannot wear them. He just likes to have them. We did not ask.`,
tornado: `washing machine|gone|Out-spun|It has met something that goes round faster. It blew itself out in a sulk.
ceiling fan|gone|Wrong way round|You put it in backwards and it unwound the whole tornado.
windmill|happy|Free power|It has lit up nine towns. It has a purpose now. It is very moved.`,
scorpion: `rollerskates|flee|Four pairs|He was fine until the tail overtook him.
sock|happy|On the pointy end|Nobody has had a sting since. He says it is cozy.
boot|sleep|His favorite place|He crawled inside and went to sleep. CHECK YOUR BOOTS.`,
alien: `cow|flee|That is what they came for|They beamed her up and left at once. She waved.
stick person|happy|A great likeness|They are putting your drawing in a museum. It will be the only thing they know about us.
toilet|happy|Take us to your leader|They bowed to it. We did not correct them. They left in peace.`,
rocket: `stop sign|stone|Fully stopped|In space. For a sign. I respect that enormously.
kangaroo|flee|Boing|It gave the rocket a leg up. It is in orbit now, and so is she.
paper plane|happy|One of the family|The rocket has promised to look out for the little one.`,
ufo: `cow|flee|One, please|They got what they came for. It was never about {p}.
frying pan|flee|Mothership?|It answered to "Mother" and led them home. It is a very old recipe.
pizza|happy|Thirty minutes or less|They had ordered it eleven light years ago. They tipped.`,
computer: `cup|smash|All over the keys|You put a drink next to it. You know what happened. Everybody knows what happened.
cat|sleep|It sat on the keyboard|It typed "gggggggggg" and that turned out to be the password.
paper clip|happy|It looks like you are|They have so much in common. They are writing a letter together.`,
blackHole: `couch|sleep|One size too big|It tried every angle. It is stuck. PIVOT. It gave up and had a nap.
donut|happy|Hole meets hole|It has never had anybody to talk to about being mostly middle.
vacuum cleaner|gone|Who sucks more?|We put them nose to nose. I am going to leave out the noise.`,
planet: `golf club|flee|FORE!|You hit it clean out of the solar system. Hole in one. Wrong hole.
hat|happy|Very smart|It had rings and it had moons, but it had never had a hat.
soap|happy|Squeaky clean|Nobody had washed it in four billion years. It is actually blue.`,
brain: `the number 7|sleep|Why seven?|It could not work out why you drew that. It is still thinking. It is smoking slightly.
question mark|stone|Hmm|It started to answer, and then it wondered what the question was. That was Tuesday.
hat|happy|No more drafts|Being only a brain is chilly work. It is so much nicer now.`,
cleaner: `poop|flee|NOPE|It has a sensor for that. It has gone to get a bigger robot.
sock|smash|It jammed|One sock in the brushes. Chunk-a chunk-a chunk-a bang.
broom|happy|Grandma?|They have the same nose. It is dusting her very gently.`,
trex: `baby carriage|happy|Who is a tiny king?|It fits. It has a rattle. Please do not mention the teeth.
t-shirt|smash|Arms too short|It tried to put it on and fell over in the most complicated way that I have ever seen.
chicken|happy|Grandson!|He saw the family resemblance at once. He is so proud. So tiny. So crunchy, he said, and we moved on.`,
trike: `donut|happy|Hoopla|One on each horn. He will not let anyone eat them. He looks magnificent.
balloon|flee|POP|He only wanted a cuddle. Three horns. One balloon. He frightened himself all the way home.
coat hanger|happy|Useful|He holds everybody's jackets now. He has always wanted to be asked.`,
ptero: `kite|happy|On a string|It followed it round and round. They are flying together. Somebody play some music.
airplane|flee|Bigger bird|It got a good look at that and decided to walk.
worm|happy|The early bird|It is the earliest bird there has ever been. It earned that.`,
bronto: `scarf|happy|Forty feet of it|Nobody had ever had the wool before. He is so warm. He is so, so warm.
necktie|happy|Business up top|He has a meeting at two. He will be there by four. It is a long neck.
sheep|sleep|Counting|He saw them coming from miles away, so he started early.`,
mammoth: `hair dryer|happy|Volume|It is all hair now. Somewhere in there, two happy eyes.
peanut|happy|Old habits|It does not know why. It just feels right.
shower|happy|Lather, rinse, repeat|There was a second, smaller mammoth in there. They are both fine.`,
stego: `toaster|happy|Plate warmer|He has seventeen plates on his back and now you can keep them all warm.
broccoli|happy|Mmm|He is a vegetarian. Nobody ever asks. They just see spikes and scream.
kite|flee|Lift off|With plates like that, he only needed a running start.`,
raptors: `door|stone|The handle|They stopped. They looked at it. They cannot do handles yet. Give them until the sequel.
dress|happy|Three in one|They are pretending to be a tall lady. Do not laugh. They are doing so well.
squirrel|flee|After it!|So clever. So organized. So easily distracted.`,
plant: `mosquito|happy|Starter|SNAP. It is on a diet now, and {p} is not on the menu.
guitar|happy|Plants like music|It is swaying. One of its leaves is holding up a tiny lighter.
fence|happy|Something to climb|It never wanted to eat anybody. It wanted a trellis.`,
toaster: `fork|smash|You never do that|NEVER do that. There was a bang. It is having a little rest.
bathtub|gone|Also never do that|We are all going to stand well back and pretend that this did not happen.
croissant|happy|Ooh la la|Something fancy, for once. It is doing it on the gentlest setting.`,
sock: `foot|happy|This is what I am for|Nobody had tried it on in years. It fits. It is crying a bit.
washing machine|gone|Tumble dry|It went in as a monster and came out as one normal sock. The other is still missing.
flip flops|flee|The enemy|Socks and flip flops cannot be seen together. It knew the rules and it left.`,
clock: `cat|sleep|Nap time|It sat on the hands. Time has stopped. It is always about ten to three now.
calendar|happy|A day off|It checked. It has not had one since it was built. It has gone fishing.
hourglass|happy|Grandpa|They sat together and talked about the old days. And the old hours.`,
duck: `bread|happy|Quack?|All of it. For him. He does not want to fight anyone ever again.
pond|happy|Home|He got in. He floated. He turned round once. That was all he ever wanted.
bathtub|happy|Bigger than usual|He is a duck. It is a bath. Nature is healing.`,
broccoli: `cheese|happy|Improved|You melted it on top. Everybody likes him now. He does not know why, and we will not tell him.
rabbit|gone|Munch|One rabbit, one broccoli, about four minutes. It would like a lie down.
steak|flee|A side dish?|He saw what he was going to be served next to and he walked out.`,
teddy: `needle|happy|Good as new|That loose ear had been bothering him for years. One stitch. Big hug.
washing machine|sleep|Warm and fluffy|He went round for forty minutes. He came out soft, and fast asleep.
bee|flee|Honey?|He followed it. He is a bear. There might be honey. There might be HONEY.`,
tv: `remote control|sleep|Off|You pointed it. You clicked it. Nobody has ever just tried that before.
couch|happy|Finally|Somebody to sit and watch. It is showing us its favorites. It has popcorn.
book|flee|The competition|I looked at it. It looked at me. It went to static and left the room.`,
fridge: `magnet|happy|From the kids|Somebody put your drawing up on it. It has never been so proud of anything.
sweater|happy|It was cold|All it ever does is stand there, freezing. Nobody ever thought to ask.
elephant|happy|Footprints in the butter|It got in. I have no idea how. The fridge is trying to act normal.`,
sorcerer: `calculator|stone|Divided by zero|He checked his evil plan with it. It has not added up. It has never added up.
plunger|smash|Of all things|The greatest wizard of the age. Undone. By a plunger. I am going to tell EVERYONE.
teddy-bear|happy|Mister Buttons?|He lost it when he was six. That is why. That was the whole reason.`
};
const LUCK = {}; // villain: { thing: { n, win, t, line } }
for (const f in LUCKY) { LUCK[f] = {}; for (const q of LUCKY[f].split('\n')) { const [n, win, t, line] = q.split('|'); if (win !== 'x') LUCK[f][n] = { n, win, t, line, id: f + '/' + n }; } }
const luckyIn = l => Object.values(LUCK[l.foe] || {}).filter(q => !l.steps.some(s => s.includes(q.n)) && !l.swap?.[q.n]);
const KINDS = { f: 'something to eat', a: 'an animal', v: 'something that travels', w: 'something to wear', t: 'something from a toolbox or a desk', m: 'something musical', h: 'something from around the house', n: 'something from nature', p: 'part of a person, or a whole one', s: 'a sign or a shape', y: 'a toy or a treasure', b: 'something somebody built' };
// a nudge towards one that has not been found yet
const luckClue = l => { const q = luckyIn(l).filter(q => !save.luck.includes(q.id)); if (!q.length) return `You have found every lucky accident here. ${cap(FOE_IS[l.foe])} would like a word.`; const g = pick(q); return pick(['Between us, {f} has a weakness for {k}.', 'I heard {f} once met {k}. It did not go to plan.', 'You could always misdraw {k}. Just a thought.', 'Somewhere out there is {k} with the name of {f} on it.']).replace('{f}', FOE_IS[l.foe]).replace('{k}', KINDS[STUFF[g.n].k]); };
const LUCK_SAY = ['That is not what we needed. Wait. WAIT.', 'Wrong! Completely wrong! Hang on.', 'Oh no. Oh NO. Oh... oh?', 'I would like it known that this was not the plan.', 'You did that on purpose. You did NOT do that on purpose.'];
const LUCK_WON = ['Two stars, and we will never speak of it.', 'I am writing this down as skill.', 'Luck is a kind of magic. A worse kind.', 'I meant to do that. So did you. Agreed?'];
const LUCK_OLD = ['You have used that one before, so one star.', 'An old trick, but it still works. One star.'];
const LUCK_ALL = Object.values(LUCK).flatMap(o => Object.values(o));
