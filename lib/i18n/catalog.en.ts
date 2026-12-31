/**
 * 영어 게임 소개. 게임마다 한 묶음:
 *   ## slug|이름|검색어|한 줄 소개   H 조작 안내  V 구성  I 소개  S 하는 방법  T 팁  F 질문? 답  P PC 조작  M 모바일 조작  B 배경  G 추천 대상
 * 여러 개는 | 로 나눠요. @pause 같은 말은 lib/i18n/site.ts 의 공통 문장으로 바뀌어요. 이모지·색·분류·관련 게임은 한국어 자료를 같이 써요.
 */
export default `
## blocks|Block Stack|Free Falling Block Puzzle|Fit falling blocks together and clear full rows
H Move and rotate with the arrow keys; press Space to drop. On mobile, use the buttons below.
V 999 stages · 10 color themes
I Block Stack is a classic falling-block puzzle: turn and slide the pieces to fill complete rows and make them disappear. Each stage has its own starting speed and obstacles, so every round is a new challenge.
S Press start and blocks begin to fall.|Use ← → to move and ↑ or X to rotate.|Press ↓ to go down faster, or Space to drop straight to the bottom.|Fill a row with no gaps to clear it and score.
T Keep the stack level to survive longer.|Leave one column open and fill it with a long piece to clear several rows at once.|Press P to pause.
F How many stages are there? There are 999, and a random one opens each time.|Can I play the same stage again? Yes. The same stage number always gives the same board, so you can practice a hard one.
P ← → move the block|↑ or X rotates it|↓ moves down faster, Space drops it|P pauses
M Use the move, rotate and drop buttons under the board|The board and buttons fit on one portrait screen
B Clearing rows with falling blocks first appeared in a 1984 computer puzzle and has been one of the best-loved puzzle styles ever since. This version adds stages with different speeds, obstacles and colors.
G Fans of classic puzzles and anyone who wants a quick burst of focus.
## strike|Number Strike|Bulls and Cows Code Guessing Game|Crack the secret number using strike and ball hints
H Choose how many digits to guess. S means right digit, right place; B means right digit, wrong place.
V 720 to 30,240 possible codes
I Number Strike is a number deduction game also known as Bulls and Cows. The computer hides a code made of different digits, and you work it out from strike (S) and ball (B) hints. Choose 3 to 5 digits to set the difficulty.
S Choose 3, 4 or 5 digits.|Type a guess to get S and B hints.|S is a digit in the right place, B is a right digit in the wrong place, and OUT means nothing matched.|Use the hints to find the whole code.
T Start with different digits to learn which ones are in the code.|Cross out impossible digits on the notepad.
F Can digits repeat? No. The hidden code always uses different digits.|Can I change the number of digits? Yes, choose 3 to 5 before you start.
P Type your guess and press Enter or the Pitch button|Click 0–9 on the notepad to rule digits out
M Tap the box to open the number pad, then tap Pitch|Use the notepad to track candidates
B People have long played this with only pencil and paper. In Korea it is called "number baseball", which is where the strikes and balls come from.
G Players who like logic, and parents who want a fun way to practice number sense.
## twenty|20 Questions Detective|Guess It in 20 Yes-or-No Questions|Uncover the mystery answer with 20 yes-or-no questions
H Find the secret answer within 20 turns, counting both questions and guesses.
V {twenty} answers · 4 topics
I In 20 Questions Detective, the computer secretly picks an animal, food, object or job. Choose from the list of questions, get honest yes-or-no answers, and narrow it down before your 20 turns run out.
S Pick a topic, or choose random.|Choose a question to get a yes or no.|When you have a good idea, make a guess. A wrong guess costs one turn.|Solve it within 20 turns to win.
T Ask questions that split the candidates in half.|Check your case notes to see what you already know.
F Do guesses use up turns? Yes. Questions and guesses share the same 20 turns.|How many answers are there? {twenty}, across animals, food, objects and jobs. The food list includes many Korean dishes, so you may discover something new.
P Click a topic to begin|Click a question to ask it|Choose a candidate and click the guess button
M Tap questions and candidates; your case notes build up below
B Each good yes-or-no question can cut the possibilities in half. That is why 20 questions are enough to pick one thing out of a huge number.
G Anyone who enjoys deduction, and families practicing how to ask good questions.
## sudoku|Sudoku|Free Online Puzzles, Easy to Hard|Fill rows, columns and boxes with 1 to 9
H Tap a cell and choose a number. No number may repeat in a row, column or bold box.
V New puzzles every time · one solution only · 3 levels
I Sudoku is a number puzzle on a 9×9 grid. Fill every row, column and 3×3 box with the numbers 1 to 9 without repeating any. Choose easy, normal or hard, and a brand-new puzzle is made each time. There is also a daily puzzle shared by everyone.
S Pick a level to create a puzzle.|Tap an empty cell and enter a number with the buttons or keys 1–9.|Make sure no number repeats in a row, column or box.|Fill every cell correctly to finish. Use a hint if you get stuck.
T Begin with the rows and boxes that are already nearly full.|Use Backspace or the erase button to fix a mistake.
F Is the puzzle different every time? Yes. A new one is generated whenever you start.|Is there always one solution? Yes. Every puzzle is checked so it has exactly one.
P Click a cell or move with the arrow keys|Type 1–9; erase with Backspace, Delete or 0
M Tap a cell, then a number button|Use the erase button to clear a number
B Sudoku grew out of Latin squares, studied by the mathematician Euler in the 18th century. It appeared in an American puzzle magazine in 1979 and became hugely popular in Japan in the 1980s. Here, easy puzzles start with 40 numbers, normal with 32 and hard with 26.
G People who enjoy calm logic puzzles and want to keep their mind sharp.
## memory|Matching Cards|Free Memory Pairs Game|Flip cards and find the matching pairs
H Flip two cards at a time. If they match, they stay open. Try to finish in as few tries as possible.
V 20 pictures · 3 levels · best score for each level
I Matching Cards is a memory game: turn over two face-down cards at a time and look for pairs. The fewer tries you need, the better your record.
S Pick a level to lay out the cards.|Turn over two cards.|Matching cards stay open; others turn back over.|Find every pair to finish. Your best result is saved.
T Say each card's position in your head.|Use the first few turns to explore as many different cards as you can.
F Where is my best score saved? In the browser on this device only.|How do the levels differ? Higher levels have more cards: 4×3, 4×4 and 6×5.
P Click a card to flip it
M Tap a card to flip it; all cards fit on a small screen
B Finding pairs among face-down cards is a very old card game, also called Concentration or Pairs. It needs no reading, so all ages can play together.
G Anyone who wants light memory practice, and families with children or grandparents.
## flood|Color Flood|Fill the Board with One Color|Spread your color until the whole board matches
H Choose a color to change the area connected to the top-left cell. Make the board one color before you run out of moves.
V New board every time · always solvable · 3 levels
I Color Flood starts from the top-left cell. Each color you pick spreads your area into its neighbors. You have a limited number of moves, so choosing the right color matters.
S Tap one of the color buttons.|Your area changes to that color and absorbs matching neighbors.|Turn the whole board one color before the moves reach 0.
T Usually the best color is the one that spreads the furthest.|Clear up colors scattered in corners early.
F How is the move limit set? The computer works out a solution first and then adds a few spare moves, so every board can be solved.|Can I change the board size? Yes. It grows with the level: 8×8, 12×12 or 16×16.
P Click a color button below the board
M Tap a color button; it is easy to play with one hand
B This style of puzzle spread across the web and phones in the 2000s. The idea is the same as the paint-bucket tool in drawing software: fill everything that is connected.
G Players looking for a short strategy puzzle.
## hangman|Balloon Hangman|Free Word Guessing Game|Guess the hidden word before the balloons pop
H Choose letters. After 7 wrong letters, all the balloons pop and the game ends.
V {hangman} English words · category hints
I Balloon Hangman is a friendly version of the classic word game. A little bear floats on seven balloons, and every wrong letter pops one. Work out the hidden English word before they are all gone.
S Check the category hint.|Choose a letter from the keyboard.|Correct letters appear in the word.|Finish the word before 7 mistakes to win.
T Try common letters first: E, A, R, I, O and T.|Look for common endings such as -ER, -LE and -ING.
F What words are used? Everyday English words in eight categories such as animals, food and nature.|Are my wins recorded? Your wins and losses are shown while you play.
P Click the letters on the screen
M Tap the letters; used ones are marked
B Hangman has been played on paper since at least the 19th century. We swapped the gallows for balloons and a bear, so children can enjoy it comfortably.
G Word lovers, children learning to spell, and English learners.
## spot|Spot the Difference|Free Find 5 Differences Game|Compare two pictures and find 5 differences
H Click the places that differ between the two pictures. You can make up to 5 mistakes.
V New pictures every time · hints available
I Compare two nearly identical pictures and find the five places where they differ. The pictures are drawn fresh every time, so you can't memorize the answers.
S Look carefully at both pictures.|Tap a spot that is different.|Correct spots are circled; wrong taps count as mistakes.|Find all 5 before making 5 mistakes.
T Scan row by row from top to bottom.|Check for missing objects, color changes and moved items in turn.
F Are there hints? Yes, use one when you are stuck.|Do the pictures repeat? No. A new layout is made every time.
P Click the difference in either picture
M Tap the difference; in portrait mode the pictures are stacked for easy comparison
B Spot-the-difference puzzles have been a favorite in newspapers and magazines for decades. Here your time, mistakes and hints are shown at the end.
G Anyone who wants to train their eye, and families looking at pictures together.
## reaction|Reaction Time Test|Measure Your Reflexes in ms|Tap the moment the screen turns green
H Wait on red and tap as soon as it turns green. Your result is the average of 5 rounds.
V Average of 5 rounds · best result saved
I This test measures how quickly you respond when the screen changes from red to green. You get the average of five rounds, and your best result is saved in your browser.
S Tap to begin; the screen turns red.|Wait for green. Tapping early means you repeat the round.|Tap as fast as you can when it turns green.|After 5 rounds you see your average and best.
T The whole screen is the button, so keep your finger ready.|Touch screens and mice have different delays, so compare on the same device.
F What is a normal reaction time? Many people score about 200–300 ms. Your device and screen add some delay.|Is my result sent anywhere? No. It is stored only in this browser.
P Click the screen or press Space or Enter|Results under 100 ms are treated as early taps and measured again
M Tap anywhere on the screen
B Reaction time is the gap between seeing a signal and moving. The waiting time changes every round, so you can't predict it. This is for fun, not a medical test.
G Friends who want to compete, and gamers warming up.
## shooter|Sky Shooter|Free Arcade Plane Shooting Game|Dodge, shoot and survive endless enemy waves
H Move with your mouse, finger or arrow keys. You shoot automatically. ⭐ adds firepower, and a boss comes every 5 waves!
V Endless waves · 4 enemy types · bosses · items
I Sky Shooter is an arcade shooting game where you dodge and shoot down waves of enemies. Your plane fires by itself, ⭐ makes your shots stronger, and a boss appears every five waves.
S Tap the screen or press Space to start.|Steer with the mouse, touch, arrow keys or WASD.|Avoid enemies and bullets while shooting them down.|Clear a wave to reach the next one.
T Stay near the bottom and move side to side.|Never miss a firepower item.|Watch the gaps between bullets, not the bullets themselves.
F Can I play on my phone? Yes. Drag your finger to move the plane.|Can I get lives back? Yes, pick up 💖 items.
P Move with the arrow keys, WASD or the mouse|Shots are automatic; Enter or Space starts the game
M Drag anywhere on the screen to move
B Vertical shooters were stars of the arcades in the late 1970s and 80s. This one keeps going forever, and enemies get tougher with each wave.
G Fans of old arcade shooters who want a short, intense round.
## breakout|Brick Breaker|Free Classic Brick Breaking Game|Bounce the ball and smash every brick
H Move the paddle with your mouse, finger or arrow keys. Tap or press Space to launch the ball.
V Different bricks each level · tough bricks · rising speed
I Brick Breaker is a classic arcade game: keep the ball bouncing with your paddle until every brick is gone. The layout changes with each level.
S Move the paddle with the mouse, touch or arrow keys.|Tap or press Space to launch the ball.|Don't let the ball fall past the paddle.|Break all the bricks to move on.
T Hit the ball with the paddle's edge for a sharper angle.|Try to send the ball behind the bricks so it bounces around up there.
F How many lives do I have? Three. The game ends when you lose them all.|Is my high score saved? Yes, in this browser.
P Move with ← → or the mouse|Launch with Space or Enter
M Slide your finger to move the paddle and tap to launch
B Brick-breaking games began in 1970s arcades. In this one, later levels add rows, bricks that need two hits, and a faster ball.
G Players who like busy arcade action in a short break.
## gomoku|Gomoku|Play Five in a Row vs Computer|Line up five stones before the computer does
H Be first to line up 5 stones across, down or diagonally. You are black; the computer is white.
V Choose who goes first · the computer attacks and defends
I Gomoku, or five in a row, is played on a 15×15 board. Take turns with the computer placing stones, and be the first to line up five in any direction.
S Choose whether you or the computer goes first.|Tap an intersection to place a stone.|The computer replies, and it's your turn again.|Line up five to win.
T Start near the center to keep all directions open.|Block an open row of three or four at once.
F Is the computer strong? It blocks your lines while building its own, so it can be tricky for beginners.|Can I undo a move? No, so think before you place a stone.
P Click where you want to place a stone
M Tap a spot; turn the phone sideways if the board looks small
B Gomoku uses the same board and stones as Go but has far simpler rules. Its name comes from the Japanese for "five" and "point".
G Players who like simple strategy games and need an opponent.
## reversi|Reversi|Play Free vs Computer, 3 Levels|Trap discs, flip them and take over the board
H Play on a dotted square to flip the discs you trap. The most discs at the end wins.
V 3 computer levels
I Reversi is a strategy game on an 8×8 board. Trap the other side's discs between yours to flip them to your color, and own the most discs at the end. Choose an easy, normal or hard computer opponent.
S Choose a level. You play black and go first.|Place a disc on a dotted square.|Discs caught between yours all flip.|If you can't move, your turn passes. The most discs wins.
T Corners can never be flipped, so they are the best squares.|Early on, limit the opponent's choices rather than flipping as many as you can.
F What if I have no move? Your turn passes automatically.|Do I need to flip many discs early? No. Having fewer discs early often gives you more choices later.
P Click a dotted square
M Tap a dotted square
B Reversi was created in England in the 1880s. The computer looks further ahead at higher levels.
G Fans of deep strategy in a short game.
## alkkagi|Alkkagi Stone Flick|Korean Go-Stone Flicking Game|Flick your stones and knock rivals off the board
H Pull a black stone back and let go. Knock all 5 white stones off the board to win!
V Opponents get stronger · realistic collisions
I Alkkagi is a Korean pastime in which you flick Go stones to push your rival's off the board. Here you pull a stone back like a slingshot. The further you pull, the harder it flies, and stones bounce off each other at realistic angles.
S Hold a black stone and pull away from your target.|The redder the bar, the stronger the shot. Let go to flick.|Take turns, and knock off all 5 white stones to meet the next rival.
T A head-on hit stops your stone and sends theirs flying.|Go for stones near the edge first; they need less power.|A full-power miss can carry your own stone off the board.
F Can I play alone? Yes. You take turns with the computer, which aims better each time you win.|What if both last stones fall? You lose if you have no stones left, so control that final shot.
P Drag with the mouse, or use X to choose a stone, ←→ to aim, ↑↓ for power and Space to shoot
M Drag a stone back with your finger and let go
B You don't need to know Go to play it, so Korean children enjoy alkkagi in classrooms and at their grandparents' homes. It even became a hit on Korean TV comedy in the early 2000s.
G Anyone curious about Korean games, and families looking for simple rules.
## monster-raise|Monster Raising|Virtual Pet Game That Evolves|Hatch an egg, care for it and watch it evolve
H Warm the egg, then feed, play, wash and train. How you care for it decides which of 3 paths it takes.
V 3 evolution paths · 10 to collect · 10 rivals · autosave
I Monster Raising is inspired by the pocket-sized virtual pets of the late 1990s. Hatch a baby monster, then feed, wash and rest it. Lots of training leads to the fire path, snacks and baths to the forest path, and balanced play to the lightning path.
S Tap "Warm the egg" until it hatches.|Watch the bars and give your monster what it needs.|Train for power, then battle by choosing Attack, Guard or Skill.|Send a grown monster off on an adventure and raise a new egg.
T Stop the training bar right in the middle for +3 power.|Battles work like rock paper scissors: Attack beats Skill, Skill beats Guard, Guard beats Attack.|When energy is low, let it sleep and come back later.
F Will my monster die if I close the page? No. It only gets hungry very slowly and never leaves.|Is it saved? Yes, automatically in this browser. Use the backup on the My records page to move it to another device.
P Click the buttons
M Tap the buttons
B In the late 1990s, tiny pets on key-ring screens swept classrooms around the world. Every monster and name here was created for this site.
G Anyone who once kept a virtual pet, and people who like a few minutes of care each day.
## hero-rpg|Hero's Tale|Free Turn-Based Dungeon RPG|Gear up, explore dungeons and beat the Demon King
H Walk with the arrow keys or by tapping. Bump into monsters to fight with attacks, magic and potions.
V New dungeons every time · bosses · 5 weapons and armors · autosave
I Hero's Tale is an old-style turn-based RPG. Prepare in the village, then explore dungeons whose maps change every time. Bosses guard the stairs on floors 5 and 10. Beat the Demon King on floor 10 to see the ending, then try the endless ancient dungeon.
S Buy potions and gear in the village, then set off.|Fight monsters and open treasure chests.|Find the stairs to go deeper. You can return to the village at any time.|Defeat the Demon King on floor 10.
T Buy weapons first to win fights faster.|Save springs ⛲ for when you are hurt; they restore HP and MP.|Fill your MP before a boss and use Flame Slash.
F Can I continue later? Yes. Your level, gold, gear and floor are saved on this device.|What happens if I fall? You lose 30% of your gold and return to the village, but keep your level and gear.|How long is it? About 30 minutes to the ending at the fastest.
P Move with the arrow keys or by clicking; choose commands with keys 1–5
M Tap cells to walk and tap commands to fight
B RPGs of the 1980s and 90s were built on this loop: prepare in town, grow stronger in the dungeon. Turn-based battles let you think without hurrying.
G Fans of retro RPGs who enjoy growing stronger step by step.
## water-bomb|Water Balloon Battle|Free Maze Bomb Action Game|Trap rivals in bubbles with water balloons
H Move with the arrow keys and drop balloons with Space. Trap rivals in the cross-shaped splash!
V Random maps · up to 3 rivals · 3 items
I Drop water balloons on a grid map to break crates, and trap rivals in bubbles with the splash that spreads in a cross. Crates hide items that give you more balloons, longer splashes and more speed.
S Drop a balloon beside a crate and step away.|Collect items to make your splash longer.|Trap a rival in a bubble, then touch it or wait.|Clear everyone to reach the next stage. You have 3 lives.
T Find your escape route before you drop a balloon.|Two balloons side by side burst together.|Your items carry over to the next stage.
F Can I play with a friend? For now it is one player against the computer.|Can my own balloon trap me? Yes, so get around a corner quickly.
P Move with the arrow keys and drop with Space|@pause
M Use the direction and balloon buttons below the board
B Grid action games with bombs began on 1980s home consoles. In the early 2000s, water-balloon versions were a big hit in Korean PC cafes.
G Players who like short, quick-thinking action.
## bubble-shooter|Bubble Shooter|Free Match-3 Bubble Popping Game|Aim, match three colors and pop the bubbles
H Aim and release to shoot. Match 3 or more to pop them; bubbles left hanging fall too.
V Endless levels · 6 colors with patterns · wall bounces
I Shoot bubbles upward to clear the ones hanging from the ceiling. Three or more of a color pop, and anything hanging below falls too. The ceiling drops after a set number of shots, so clear the board before the bubbles cross the red line.
S Aim with the mouse or finger; the dotted line shows the path.|Release to shoot.|Match 3 or more and clear them all to advance.
T Cut off a bubble near the top to drop everything below it for double points.|Bounce shots off the walls to reach deep gaps.
F Can I play if colors are hard to tell apart? Yes. Each color also has its own pattern (●▲■◆★♥).|When does it end? When a bubble touches the red dotted line.
P Aim and click, or use ←→ to aim, Space to shoot and ↓ to swap|@pause
M Slide to aim and lift your finger to shoot
B Bubble-shooting puzzles were a favorite for pairs in 1990s arcades, and they are still one of the most popular puzzle styles.
G Anyone who wants a quick mental break and a satisfying cascade.
## road-racer|Road Racer|Retro Arcade Driving Game Online|Dodge traffic and race from checkpoint to checkpoint
H Your car speeds up by itself. Dodge with ← → and pass yellow checkpoints for more time.
V Endless road · changing scenery · curves and hills
I Road Racer brings back arcade driving with a road that stretches to the horizon. Curves push you outward and cars appear suddenly over hills. Pass checkpoints before time runs out and drive as far as you can.
S Your car accelerates automatically.|Use ← → to avoid traffic.|Pass yellow checkpoints to gain time.|When the time reaches 0 it's over. Distance is your score.
T Move to the inside lane before a curve.|Leaving the road slows you a lot; a light brake is better.|A crash costs 2 seconds, so don't force a pass.
F Is there a gas pedal? No. Just focus on steering.|Does the road end? No. Traffic gets heavier and checkpoints give less time as you go.
P Steer with ← →, brake with ↓|@pause
M Use the ◀ ▶ buttons or tap the left or right side|🛑 is the brake
B Racing games of the 1980s weren't true 3D. They drew the road as thin strips of changing size, and this game uses the same trick.
G Fans of arcade racing and a sense of speed.
## dance-step|Dance Step|Free Arrow Rhythm Game|Hit the arrows on the beat
H Press the matching arrow key when an arrow meets the boxes at the top. Turn sound effects on to hear the music.
V 3 original songs · 3 levels · grades S to C
I Dance Step turns the arcade dance pad into a game for your fingers. Press the right direction just as an arrow reaches the top for a Perfect. Combos can double your score. The songs are original and played live by the game, so they never drift off the beat.
S Choose a level and a song.|Press the same direction when the arrow lines up with the box.|Misses drain the bar at the top; at 0 the song ends.|Finish to earn a grade from S to C.
T Listen to the beat instead of chasing the arrows.|Easy uses only main beats. Move up once you can hold a combo.|Bluetooth earphones may lag; speakers or wired earphones work better.
F Why is there no sound? Check that sound effects are on below the game and that your phone isn't muted.|Are there famous songs? No. All the music was made for this site.
P Arrow keys or A·S·W·D|@pause
M Tap the four lanes directly, or use the arrow buttons
B In the late 1990s, crowds gathered around dance machines at arcade entrances. Four arrows were enough for anyone to join in.
G People who love rhythm and remember arcade dance pads.
## street-fight|Street Fight King|Free 1-on-1 Fighting Game|Beat six fighters with punches, kicks and fireballs
H ←→ move, ↑ jump, ↓ crouch, X punch, C kick, Space fireball. Move away from your opponent to block.
V 6 opponents · block, crouch, fireball · 60-second rounds
I A one-on-one fighting game in the arcade style. Mix fast punches, long kicks and flying fireballs to empty your opponent's health first. Step back to block, and use a fireball when your blue gauge is at 40 or more.
S Get close and punch or kick.|Press away from your opponent to block.|Hits and blocks fill the blue gauge for fireballs.|Beat all six to become the king.
T Kicks reach further than punches but are slower.|Crouch to avoid a punch.|Jump over a fireball or cancel it with your own.
F What happens when time runs out? After 60 seconds, the fighter with more health wins.|Is there a two-player mode? Not yet. You fight the computer.
P Arrow keys to move, X(J) punch, C(K) kick, Space(L) fireball|@pause
M Move with the left buttons and attack with 👊 🦵 🌀
B In the early 1990s, arcades were packed with fighting games and winners kept their seat. All the fighters and moves here are original.
G Players who enjoy reading distance and timing.
## ladder-squirrel|Ladder Squirrel|Retro Ladder Platform Game|Climb ladders, dodge snakes and collect the food
H ←→ move, ↑↓ climb, Space jump. Avoid snakes and collect all the food.
V New 6-floor map each stage · faster and faster snakes
I Ladder Squirrel is a one-screen action game in the style of 1980s arcades. Climb between six floors, collect every acorn, mushroom and apple, jump over gaps and avoid the snakes.
S Press ↑ or ↓ at a ladder to change floors.|Jump over gaps and snakes with Space.|Collect everything within 60 seconds. Time left becomes points.
T Falling through a gap doesn't hurt. Use it as a shortcut.|Snakes can't cross gaps, so wait until they turn away.|Start from the top floor and work down.
F Is the map always the same? No. Gaps, ladders and food are placed anew, and every map can be cleared.|How many lives are there? Three. A snake or running out of time costs one.
P Move with the arrow keys or WASD, jump with Space|@pause
M Use the buttons below; ⤴ jumps
B Early 1980s arcades were full of single-screen games made of ladders and platforms. Fruit-collecting animals were especially popular in Korea.
G Fans of old ladder games and simple jumping.
## land-grab|Land Grab|Free Territory Capture Game|Draw lines and claim 75% of the board
H Draw a line across open land back to your own. The side without enemies becomes yours. Reach 75% to advance!
V A hidden pattern each level · up to 4 enemies
I Leave the border, draw a line through open land and return to your territory to claim the area. If an enemy touches your unfinished line, or you cross it yourself, you lose a life. The fun is balancing greed and safety.
S Move along the border with the arrow keys.|Step inside to draw a yellow line, and connect it to your land.|Claim over 75% to reach the next level.
T Trap an enemy in a small corner to win a huge area.|Claiming more than 20% at once doubles the points.|When enemies are close, take small bites.
F How do enemies move? They bounce around in open land and never enter yours.|Can I go back along my line? No. Touching your own line costs a life.
P Move with the arrow keys or WASD|@pause
M Swipe or use the buttons to change direction
B It combines a playground game of scratching borders in the dirt with the line-drawing arcade games of the 1980s and 90s.
G Players who like tension, strategy and quick hands.
## jelly-pop|Jelly Pop|Color Chain Falling Puzzle|Join four jellies and set off big chains
H Turn the falling pairs and connect 4 or more of a color. Chains multiply your points!
V 5 jelly colors · endless levels · double points per chain
I Jellies fall in pairs. Connect four or more of the same color and they pop. When the jellies above fall and make another group, a chain starts, doubling the points each time. The game ends when the stack reaches the ✕ in the middle.
S Move with ←→ and rotate with ↑.|Drop with Space; the faint image shows where it will land.|Join 4 or more sideways or up and down.
T Put another color on top of a group of three to plant a chain.|Build from both walls and keep the middle clear.|Look at the next pair and plan two moves ahead.
F Do diagonals count? No, only sideways and up-and-down connections.|How is it different from Block Stack? You gather colors instead of filling rows, and jellies fall separately to make chains.
P ←→ move, ↑ rotate, ↓ faster, Space drop|@pause
M Use the buttons below|Tap the board to rotate, swipe down to drop
B Color-chain puzzles were a big hit in the 1990s. Planning chains gives them so much depth that contests are still held today.
G Anyone who loves chain reactions.
## typing-rain|Typing Rain|Free Falling Words Typing Game|Type the falling words before they land
H Type a word and press Enter to clear it. Words that land cost HP. Yellow words are a bonus!
V {typing} English words · 3 levels · letters per minute
I Typing Rain is a typing game in which English words fall from the sky. Every 12 words you clear, they fall faster and more often. Streaks earn bonus points, and you see how many letters you typed per minute at the end.
S Choose a level and press start.|Type a falling word and press Enter.|The game ends when 10 words reach the ground.
T Type the lowest word first. Red words are urgent.|Yellow words give 50 extra points and 1 HP.|A mistake ends your streak, so accuracy pays off.
F Does it work on a phone? Yes. Tap the box to open the keyboard. Start on Easy.|Do capital letters matter? No. Upper and lower case both count.
P Type and press Enter
M Type on the screen keyboard and tap Enter
B Falling-word games were the most popular part of typing lessons in 1990s computer rooms.
G Children and adults practicing typing, and English learners.
## sokoban|Box Push Warehouse|Free Box Pushing Puzzle, 25 Levels|Push every box onto its target
H You can push boxes but never pull them. Move every box onto a red dot.
V 25 levels · fewest-push records · undo · autosave
I Push the boxes in a warehouse onto their marked spots. You can't pull a box or push two at once, so a box in a corner is stuck. All 25 levels were checked to be solvable, and each shows the fewest pushes needed.
S Move with the arrow keys or swipes.|Stand behind a box and push it onto a red dot.|Place them all to open the next level. Undo if you get stuck.
T A box in a corner can't come out again.|A box against a wall can only slide along it. Check that there is a target on that wall.|Plan the path of the last box first.
F Are any levels impossible? No. A program solved all 25.|Is my progress saved? Yes. Cleared levels and best pushes stay on this device.
P Move with the arrow keys or WASD, Z to undo, R to restart
M Swipe or use the direction buttons
B Box-pushing puzzles were born in Japan in the early 1980s. The rules fit in one line, yet they are hard enough to be used in AI research.
G Puzzle fans who like to think several moves ahead.
## sachunsung|Tile Connect|Free Picture Pair Matching Puzzle|Link matching tiles with up to two turns
H Tap two matching tiles. They vanish if a line with at most two turns can connect them.
V 3 levels (36, 64 or 80 tiles) · hints and shuffle · new layouts
I Find two matching pictures and clear them. A line between them may turn at most twice and can't pass through other tiles, but it may run around the outside. If no pairs are left, the tiles shuffle by themselves, so you never get stuck.
S Choose a level to lay out the tiles.|Tap two matching tiles; a line appears and they vanish.|Clear them all in time. Seconds left become points.
T Clear outer tiles first to open paths.|Matching tiles side by side can always be cleared.|Hints and shuffles cost 10 seconds each.
F Do I need to know mahjong? No. The idea came from mahjong tiles, but this only uses pictures.|What if nothing connects? The remaining tiles are shuffled automatically.
P Click two tiles
M Tap two tiles
B Known as "Sacheonseong" in Korea, this puzzle was loved by all ages in 1990s arcades and on early game sites. Fruit and animal pictures make it easy for children too.
G Sharp-eyed players, and families looking for an easy puzzle.
## germ-war|Germ War|Clone and Jump Strategy Board Game|Clone, jump and turn the board your color
H One cell away clones, two cells jumps. All enemy germs around the landing cell become yours.
V 3 computer levels · win record saved
I Germ War is a 7×7 strategy game about filling the board. Move one cell away to add a germ, or jump two cells to relocate. Either way, every enemy germ touching your landing cell turns your color, so the lead can change until the end.
S Pick one of your green germs.|Green cells clone, yellow cells jump. Tap a cell to go there.|When the board is full or no one can move, the most germs wins.
T Prefer cloning; it adds a germ each time.|Avoid spots surrounded by empty cells. Use walls and corners.|Land in the middle of a cluster to flip many at once.
F Is it like Reversi? You flip pieces, but without lines: all eight neighbors change at once.|What if I can't move? The turn passes automatically.
P Click a germ, then a cell
M Tap a germ, then a cell
B This style of game was created in the United States in the late 1980s and spread through arcades and PCs in the 1990s. Koreans know it as "Segyunjeon", or Germ War.
G Players who like easy rules and big comebacks.
## janggi|Janggi|Play Korean Chess Online vs Computer|Learn and play traditional Korean chess
H You are green (Cho). Tap a piece to see where it can go. Checkmate the enemy general to win!
V 3 computer levels · 4 setups · undo
I Janggi is Korea's traditional chess. Two armies, Cho and Han, try to checkmate each other's general. Legal moves are shown when you tap a piece, so it's easy to learn. Pieces are labeled in short English: Gen (General), Cht (Chariot), Can (Cannon), Hrs (Horse), Ele (Elephant), Grd (Guard) and Sol (Soldier).
S Choose a level and a setup for your horses and elephants.|Tap a piece, then a marked point.|Threatening the general is check. If it can't be stopped, it's checkmate.
T Open paths for your chariots early by moving the end soldiers sideways.|A cannon needs one piece to jump over. The center file is a strong place for it.|Horses and elephants can be blocked, so block your opponent's.
F What if both generals face each other? Play simply continues in this version.|What if no one wins? After 200 moves, the points left decide it: Chariot 13, Cannon 7, Horse 5, Elephant 3, Guard 3, Soldier 2, with a 1.5 bonus for Han.|Can I pass? Yes, when you are not in check.
P Click a piece, then a point
M Tap a piece, then a point
B Janggi is said to recall the war between the Chinese states of Chu and Han. Over time it gained rules found only in Korea, such as moving along the palace diagonals and cannons that must jump.
G Chess fans who want something new, and anyone interested in Korean culture.
## snake|Snake|Play the Classic Snake Game Free|Eat apples, grow longer and don't crash
H Turn with the arrow keys, WASD or swipes to eat apples. Don't hit the walls or yourself.
V Gets faster as you eat · best score saved
I Snake is the classic game where each apple makes you one cell longer. Your own body becomes the obstacle, so planning your path matters more and more.
S Press start or Enter to begin moving.|Change direction to reach the apple.|Hitting a wall or your body ends the game.
T Circle along the edges to stay safe as you grow.|Think about where your body will be before you turn.|Pressing the opposite direction is ignored, so you can't turn back into yourself.
F Does it keep getting faster? It speeds up with each apple until it reaches a top speed.|How do I play on a phone? Swipe the way you want to turn.
P Turn with the arrow keys or WASD|@pause
M Swipe up, down, left or right|@leave
B Snake games started in 1970s arcades and spread everywhere on 1990s mobile phones. The simple rules also make it a popular first programming project.
G Anyone who wants quick focus or a bit of phone-game nostalgia.
## meteor-dodge|Meteor Dodge|Free Falling Object Dodging Game|Slip between falling meteors and survive
H Move left and right to avoid meteors. Grab a 💎 for a shield!
V Faster and faster meteors · shield item
I Dodge the meteors pouring from the sky and last as long as you can. They become faster and more frequent over time. A gem gives you a shield.
S Move your ship left and right at the bottom.|Avoid meteors and catch 💎 on purpose.|A hit without a shield ends the game.
T Stay near the middle so you can go either way.|Spot the gap first and move early.
F How is the score counted? By how long you last and how many meteors you avoid.|What does the shield do? Each gem protects you from meteors for a short time.
P Move with ← → or A·D|@pause
M Hold and drag left or right|@leave
B Dodging falling things is one of the simplest game ideas, and it has stayed popular for decades.
G People who want to test their reflexes in under a minute.
## flap-bird|Wing Flap|Free One-Button Flying Game|One tap to flap through the gaps
H Tap or press Space to fly up. Pass a gap for 1 point.
V Gaps get narrower · best score saved
I A one-button game: tap to flap, let go and gravity pulls you down. Every pair of pillars you pass is worth a point. It's simple, but it takes time to master.
S The bird starts falling as you begin.|Tap or press Space to flap.|Touching a pillar or the ground ends the game.
T Tap in a steady rhythm rather than in bursts.|Aim slightly below the middle of the gap.
F Do the gaps change? Yes. They get narrower and faster as you score.|Which keys work on PC? Space, ↑, W and mouse clicks.
P Flap with Space, ↑, W or a click|@pause
M Tap anywhere to flap|@leave
B One-finger games boomed with smartphones. Timing alone separates beginners from experts.
G Players who like short, intense challenges and score battles.
## dino-run|Dino Run|Free Endless Desert Runner|Jump cacti and duck under birds
H Jump with Space, ↑ or a tap; duck with ↓ or a downward swipe.
V Speeds up over time · birds appear after 12 seconds
I Guide a dinosaur running through an endless desert. Jump over cacti and duck under birds. Distance is your score, and the pace keeps rising.
S The dinosaur runs by itself.|Jump over cacti and duck under low birds.|Hitting an obstacle ends the run.
T Jump a little earlier than feels natural.|As you speed up, start your jumps sooner.
F When do birds appear? About 12 seconds into the run.|How do I duck on a phone? Swipe down.
P Space, ↑ or W to jump; ↓ or S to duck|@pause
M Tap to jump, swipe down to duck|@leave
B Endless runners are easy to control and quick to play, which makes them a favorite for short breaks.
G Commuters and anyone who wants to clear their head.
## sky-jump|Sky Jump|Free Endless Jumping Game|Bounce from platform to platform into the sky
H Your character bounces by itself. Move left and right to land on platforms.
V Moving platforms · height score
I Steer a bouncing character up as high as you can. If you leave one side of the screen you come back on the other, which helps you reach distant platforms.
S Your character begins to bounce.|Move sideways to land on the next platform.|Miss and fall off the bottom, and it's over.
T Remember that the two sides of the screen are connected.|Aim for where a moving platform will be.
F How do I score? By height.|Do the platforms change? Yes. They get further apart and more of them move.
P Move with ← → or A·D|@pause
M Hold the left or right side of the screen|@leave
B Endless vertical jumping games became famous in the early days of smartphones.
G Fans of cute, casual high-score games.
## alien-invasion|Alien Invasion|Free Retro Alien Shooting Game|Stop rows of aliens before they land
H Move left and right and shoot the aliens. Watch out for their fire.
V Faster every wave · 3 lives
I Rows of aliens march side to side and come closer. Shoot them all to face a faster wave. The game ends if they land or you lose all your lives.
S Move your cannon and shoot.|Avoid alien fire and hit them all.|Each wave is faster than the last.
T Clear the outer columns first to slow their descent.|When there are many bullets, dodge first and shoot later.
F How do I shoot? Hold Space, or keep your finger on the screen to fire automatically.|How many lives are there? Three.
P Move with ← → and shoot with Space|@pause
M Drag left or right to move and fire|@leave
B Marching-alien shooters started the arcade boom of the late 1970s.
G Fans of retro arcades and beginners to shooting games.
## maze-muncher|Maze Muncher|Free Maze Chase Arcade Game|Eat every dot and escape the ghosts
H Travel the maze with arrow keys or swipes and eat the dots. Big dots let you chase the ghosts for a while.
V 4 ghosts · power dots · repeating stages
I Clear each stage by eating every dot in the maze while four ghosts chase you. Eat a big dot in a corner and they turn blue, so you can catch them for bonus points.
S Move around and eat the dots.|Touching a ghost costs a life.|After a big dot, catch the blue ghosts.
T Press the next direction just before a junction for smooth turns.|Save big dots until ghosts are close.
F When do ghosts come out? One at a time at the start.|What are the side passages? Leave on one side and you appear on the other.
P Move with the arrow keys or WASD|@pause
M Swipe to turn|@leave
B Maze-chase games were a worldwide sensation in 1980 and remain a symbol of classic gaming.
G Arcade fans who like planning a route at speed.
## ping-pong|Paddle Tennis|Free Retro Table Tennis Game|Rally with the computer, first to 7 wins
H Move your paddle at the bottom to return the ball. First to 7 points wins.
V Angles change with where you hit · first to 7
I A classic table-tennis video game against the computer. Hitting the ball near your paddle's edge sends it at a sharper angle and catches your opponent out.
S Move your paddle to return the ball.|If the computer misses, you score.|The first to 7 wins.
T Use the paddle's edge for angled shots.|The ball speeds up in long rallies, so get into position early.
F Can the computer be beaten? Yes. It reacts late to fast, angled balls.|How many points do I need? Seven.
P Move with ← → or the mouse|@pause
M Drag left or right|@leave
B Two paddles and a ball: games like this marked the start of video games in the early 1970s.
G Players who like short duels and video game history.
## road-cross|Road Cross|Free Endless Street Crossing Game|Cross busy roads and rivers, one hop at a time
H Hop forward with ↑ or a tap and dodge sideways. Ride logs across rivers.
V Endless roads · an eagle comes if you wait too long
I Hop between speeding cars and floating logs and get as far as you can. Each step forward is a point. Don't stay in one place, or an eagle will grab you.
S Hop forward with ↑ or a tap; move sideways with ← →.|A car or the water ends the game.|Step on the logs to cross rivers.
T The safest moment is just after a car passes.|Don't let a log carry you off the screen.
F How do I score? By the furthest row you reach.|Can I stand still? Not for long. The eagle comes after about 8 seconds.
P Move with the arrow keys|@pause
M Tap to hop forward, swipe to move|@leave
B Road-crossing games began in early 1980s arcades and returned as endless games on smartphones.
G Fans of timing games and short rounds.
## meteor-hunt|Meteor Hunt|Free Space Rock Shooting Game|Spin, shoot and split the space rocks
H Turn your ship, aim and shoot. Big rocks break into smaller pieces.
V Splitting rocks · 3 shields
I Your ship sits in the middle while rocks fly in from every side. Big ones break into smaller, faster pieces. The game ends when all three shields are gone.
S Turn with ← → and shoot with Space.|On a phone, touch the direction you want to shoot.|Each collision breaks one shield.
T Split big rocks while they are still far away.|Small pieces are fast, so deal with the closest first.
F How many shields are there? Three.|How do I aim on a phone? Your ship turns and fires toward your finger.
P Turn with ← →, shoot with Space, or aim with the mouse|@pause
M Touch where you want to shoot|@leave
B Rock-splitting space shooters became famous with the glowing line graphics of 1979 arcades.
G Shooting fans who like watching every direction.
## missile-defense|Missile Defense|Free Retro City Defense Game|Shoot down missiles and save six cities
H Tap where a missile is heading to launch an interceptor. Anything caught in the blast explodes.
V Waves · 6 cities · limited ammo
I Protect six cities from missiles falling from the sky. Explosions happen where you tap, so aim ahead of each missile. Ammo is limited, so make every shot count.
S Tap to send an interceptor to that spot.|Missiles touching the blast are destroyed.|The game ends when every city is gone.
T Aim a little ahead of the missile, not at it.|Wait until several missiles are close together and take them out with one shot.
F Is ammo refilled? Yes, after every wave. Leftover ammo and cities earn bonus points.|Can I play with a keyboard? Yes. Aim with the arrow keys and fire with Space.
P Click to intercept, or use the arrow keys and Space|@pause
M Tap where you want the blast|@leave
B City-defense games began in 1980 arcades and are remembered for their focus on prediction.
G Players who like strategic shooting and touch controls.
## tank-fortress|Tank Artillery Battle|Free Turn-Based Tank Game|Read the wind and land the perfect shot
H Set the angle and power, then fire! Read the wind and bring the enemy tank's HP to 0.
V 3 computer levels · 3 battlefields (hills, low-gravity moon, island) · random terrain
I Two tanks take turns firing across hilly ground. Shells curve with gravity and wind, and every blast leaves a crater. Get the enemy's HP to 0 first. You can also fight on the low-gravity moon or on islands split by the sea.
S Choose a battlefield and a level.|Set the angle and power, move a little if you like, then fire.|See where the shell lands and adjust. A direct hit does 45 damage; near misses do less.
T Your last shot stays on screen as a dotted line. Use it as a guide.|Use less power with a tailwind and more against the wind.|High angles can hit a tank behind a hill.|On the moon use about 40 power; on the island, dig away the ground under your enemy.
F How good is the computer? Hard is almost exact; Easy misses quite a lot.|Does the wind change? Yes, every turn. Its direction and strength are shown at the top.|Can I move? Yes, as far as your fuel allows each turn.
P ← → angle, ↑ ↓ power, A·D move, Space fire|You can also use the sliders and buttons
M Drag the sliders and tap Fire|Use the move buttons to change position
B Turn-based artillery games were a favorite with friends in PC cafes in the 1990s and 2000s. They also give you a feel for the physics of projectiles.
G Fans of classic artillery games and strategy with a touch of physics.
## chess|Chess|Play Free Online vs Computer|Play a full game of chess against the computer
H Tap one of your white pieces to see its moves. Checkmate the enemy king to win!
V 3 computer levels · undo · win record
I Play chess with the full international rules, including castling, en passant, promotion and stalemate. The computer really reads ahead. Beginners can start on Easy, and you can take back a mistake.
S Choose a level. You play white and go first.|Tap a piece to see dots where it can move (circles are captures), then tap a square.|Checkmate wins. No legal moves without check is stalemate, a draw.
T Move a center pawn, then bring out knights and bishops.|Castle early to keep your king safe.|Before each move, ask what your opponent is threatening.
F How do I castle? Tap your king, then the square two steps toward the rook. Neither may have moved, the way must be clear, and you can't be in check.|How does promotion work? When a pawn reaches the last row, choose a queen, rook, bishop or knight.|How strong is the computer? Hard reads 3 moves ahead plus captures. Easy makes many mistakes.
P Click a piece, then a square
M Tap a piece, then a square
B Chess grew from the 6th-century Indian game chaturanga, and its modern rules settled in 15th-century Europe. In 1997 a computer beat the world champion for the first time in a match.
G Beginners who want to learn and players who need a practice partner.
## connect-four|Four in a Row|Free Drop Disc Game vs Computer|Drop discs and line up four first
H Tap a column to drop a disc. Be first to line up four across, down or diagonally.
V 3 computer levels · win record
I Take turns dropping discs into an upright board 7 columns wide and 6 rows high. Because discs stack from the bottom, you must think about which spaces your move opens up.
S Choose a level.|Tap a column; the disc falls to the lowest space.|Four in a line wins. A full board is a draw.
T Take the center column; it gives you the most lines.|Don't fill the space just below a winning spot for your opponent.
F How far ahead does the computer look? Seven moves on Hard.|How is it different from Gomoku? You need only four, and gravity decides where discs land.
P Click a column
M Tap a column
B Dropping discs into a standing grid became a family favorite in the 1970s. Computers later proved that the first player can always win with perfect play.
G Players who want a quick duel, and board-game families.
## checkers|Checkers|Play Free Draughts vs Computer|Jump, capture and crown your kings
H Tap a piece, then a square. You must capture when you can, and pieces reaching the far row become kings.
V 3 computer levels · multi-jumps · kings · win record
I Move diagonally on the dark squares and jump over enemy pieces to capture them. Captures are mandatory and can be chained. A piece that reaches the far row becomes a king (👑) and can move backward.
S Tap your piece (🔴) to see its moves in green.|Jump diagonally over an enemy to capture it. If you can capture, you must.|You win when your opponent can't move.
T Pieces on the edge can't be captured.|Guard your back row to stop enemy kings.
F How do kings move? One step in all four diagonal directions, and they can capture that way too.|Are there draws? Yes, after 160 moves.
P Click a piece, then a square
M Tap a piece, then a square
B Checkers, called draughts in Britain, is centuries old. In 2007 computers proved that perfect play by both sides ends in a draw.
G Anyone who finds chess too hard but wants to practice thinking ahead.
## dots-boxes|Dots and Boxes|Play the Pencil Game Free Online|Draw lines and close the most boxes
H Tap a line between dots. Whoever draws the fourth side takes the box and goes again.
V 3 computer levels · 3×3, 4×4, 5×5 boards · win record
I Take turns drawing lines between dots. Draw the last side of a box and it's yours, and you go again. That can lead to long, exciting chains near the end.
S Choose a board size.|Tap an empty line between two dots.|Finish a box to color it and go again. The most boxes wins.
T Drawing a third side gives your opponent a box, so put it off.|Count the long chains near the end; one player will take them all.
F How does the computer play? From Normal up, it avoids giving boxes away and never misses one.|Can I change the board? Yes: 3×3, 4×4 or 5×5.
P Click a line between dots
M Tap a line between dots
B This pencil-and-paper game was described by a French mathematician in the 19th century. Behind the simple rules lies deep strategy about chains.
G Anyone who played it in a school notebook, and fans of counting ahead.
## mancala|Mancala|Play Free Kalah vs Computer|Sow seeds and fill your store
H Choose a pit in your row to sow seeds to the right. End in your store and go again!
V 3 computer levels · Kalah rules (6 pits, 4 seeds) · win record
I Mancala is an ancient family of seed-sowing games from Africa and the Middle East. Pick up all the seeds in one of your pits and drop them one by one, counterclockwise. End in your store to go again, or in your own empty pit to capture the seeds opposite.
S Tap a pit in the bottom row.|Seeds are sown to the right and into your store.|When one side is empty the game ends. The most seeds wins.
T First use a pit whose seeds exactly reach your store.|Keep a pit empty opposite a full one to set up a capture.
F Which rules are used? Kalah, the best-known version, with 6 pits and 4 seeds each.|How does capturing work? If your last seed lands in your own empty pit and there are seeds opposite, you take both.
P Click one of your pits
M Tap one of your pits
B The name comes from an Arabic word meaning "to move". It is among the oldest board games in the world, with hundreds of local versions.
G Players who like counting and want to try a world classic.
## 2048|2048|Play the Number Merge Puzzle Free|Slide and merge tiles up to 2048
H Slide all tiles with the arrow keys or swipes. Equal numbers merge.
V Random tiles · keep going after 2048
I Slide the tiles on a 4×4 board to merge equal numbers: 2 and 2 make 4, 4 and 4 make 8, all the way to 2048. A new tile appears after each move, so keep the board from filling up.
S Slide the tiles in one direction.|Equal tiles merge and add to your score.|The game ends when nothing can move. You can continue after 2048.
T Keep your biggest tile in one corner.|Avoid the direction that pulls it out of the corner.
F Does it end at 2048? No. Choose "Keep going" to aim for 4096 or 8192.|Is my best score saved? Yes, on this device.
P Slide with the arrow keys or WASD
M Swipe the board, or use the arrow buttons
B 2048 was made by a young web developer over a weekend in 2014 and shared for free. It spread around the world within days.
G Anyone who likes quiet number puzzles.
## minesweeper|Minesweeper|Play Free Online, No Download|Use number clues to avoid every mine
H Tap to open. A number shows how many of the 8 cells around it hold mines. Flag cells you think are mines.
V Beginner 9×9 · Medium 12×12 · Expert 14×16 · first click always safe
I Minesweeper is a logic puzzle: use number clues to work out where the mines are and open every safe cell. The area around your first click is always safe, so you start with logic, not luck.
S Open any cell to begin.|Flag the mines (right-click on PC, flag mode on a phone).|Open all the safe cells to win. Tap an open number to open its neighbors at once.
T If a "1" touches only one closed cell, that cell is a mine.|Learn common patterns such as 1-2-1 and 1-1 to get much faster.
F How do I place flags on a phone? Turn on flag mode, then tap a cell.|What is recorded? Your fastest time for each level.
P Left-click opens, right-click flags|Click a number to open the cells around it
M Tap to open; turn on flag mode to place flags
B Mine-finding puzzles came with home computers in the 1990s and filled many an office break around the world.
G Logic lovers and anyone who misses classic PC games.
## fifteen-puzzle|15 Puzzle|Free Sliding Number Puzzle|Slide the tiles back into order
H Tap a tile in line with the gap to slide it. Put the numbers in order to finish.
V 3×3, 4×4, 5×5 · always solvable
I Slide numbered tiles into the empty space until they are in order. Tap a tile further along to slide several at once. Choose from 3×3 (8 puzzle) up to 5×5 (24 puzzle).
S Choose a size to get a shuffled board.|Tap a tile in the same row or column as the gap.|Finish with 1 first and the gap at the bottom right.
T Complete the top rows first, then solve the last two rows column by column.|Tiles in the right place turn green.
F Are some boards impossible? No. They are shuffled backward from the solution.|What is recorded? Your fewest moves for each size.
P Click the tile to slide
M Tap the tile to slide
B In 1880 this puzzle caused a craze across the United States. Mathematicians showed that half of all arrangements can never be solved.
G Fans of hands-on puzzles and spatial thinking.
## lights-out|Turn Off the Lights|Free Light Switch Logic Puzzle|Flip the cells until every light is off
H Pressing a cell flips it and its four neighbors. Turn all the lights off to advance.
V 4×4, 5×5, 6×6 · endless levels
I Press a cell and it flips along with the cells above, below, left and right. Turn off every light to win. Pressing a cell twice cancels out, so the secret is finding the right combination.
S Choose a board size.|Press cells to flip lights in a cross shape.|Turn them all off to reach the next level.
T Work down row by row, pressing the cell under each lit one.|Pressing the same cell twice is the same as not pressing it.
F Can every board be solved? Yes. Each is made by pressing cells on a dark board.|What is recorded? The highest level you reach.
P Click a cell
M Tap a cell
B Light-switch puzzles became popular as electronic toys in the 1990s. They also appear in math books because they can be solved with linear algebra.
G People who enjoy discovering the rule behind a puzzle.
## hanoi|Tower of Hanoi|Play Free Online, 3 to 7 Disks|Move the tower one disk at a time
H Tap a peg to pick up its top disk, then tap where to put it. Move the whole tower to the right peg.
V 3 to 7 disks · minimum-move challenge
I Move a stack of disks from the left peg to the right. You can move only one at a time, and never put a larger disk on a smaller one. With n disks, the fewest moves is 2ⁿ−1.
S Choose the number of disks.|Tap the peg to take from, then the peg to place on.|Stack them all in order on the right peg.
T With an odd number of disks, move the smallest to the right first; with an even number, to the middle.|Keep moving the smallest disk in the same direction.
F What is the minimum? 7 moves for 3 disks, 15 for 4 and 127 for 7.|Why do programmers like it? It's the classic example of recursion: solving a big problem by solving smaller copies of it.
P Click a peg
M Tap a peg
B The French mathematician Édouard Lucas introduced this puzzle in 1883.
G Students building logical thinking, and fans of calm puzzles.
## nonogram|Nonogram|Free Picture Logic Puzzles Online|Follow the numbers and reveal the picture
H Numbers show the lengths of filled runs. Fill the right cells to complete the picture.
V 5×5, 8×8, 10×10 · generated puzzles solvable by logic
I Nonograms are picture puzzles. A clue of "3 1" means three filled cells in a row, a gap, then one more. Every puzzle here is checked so you can solve it by logic, with no guessing.
S Choose a size.|Fill cells using the clues, and mark sure blanks with ✕.|Match every line to finish. Completed clues fade.
T Start with big numbers. A 7 in a row of 10 always fills the middle 4.|Use ✕ marks generously to avoid mistakes.
F Do I ever have to guess? No. Only puzzles that logic can solve are shown.|How do I mark ✕ on PC? Right-click.
P Left-click fills, right-click marks ✕
M Tap to fill; turn on ✕ mode to mark blanks
B Nonograms began in Japan in the late 1980s and spread through magazines and handheld games. In Korea they are called "Nemo Logic".
G Sudoku fans looking for a longer, quieter puzzle.
## maze|Maze|Free Random Maze Game Online|Guide the mouse to the cheese
H Move the mouse with arrow keys or swipes. It slides along until the next junction.
V 8×8, 13×13, 18×18 · a new maze every time
I Guide a mouse from the top left to the cheese at the bottom right. The maze is new every time, and your path is colored so you can see where you've been.
S Choose a size.|Move with the arrow keys, WASD, swipes or buttons.|Reach the cheese to record your time.
T Stuck? Keep one hand on a wall and follow it.|Rule out dead ends with your eyes before you move.
F Is the maze different each time? Yes.|Can I reach every cell? Yes, and there is exactly one path between any two cells.
P Move with the arrow keys or WASD
M Swipe the maze or use the arrow buttons
B Mazes run from ancient Greek myth to garden hedges and paper puzzles. Generating them by computer is also a lovely example of graph theory.
G Children and parents, and anyone who likes finding the way.
## gem-match|Gem Match|Free Match-3 Jewel Puzzle|Swap gems and set off sparkling chains
H Tap two neighboring gems to swap them. Line up 3 or more to clear them and start chains.
V 25 moves · chain bonuses · new board if stuck
I Swap neighboring gems to line up three or more of a kind. New gems fall in from above, and chains multiply your score. See how high you can score in 25 moves.
S Tap a gem, then one next to it.|Swaps that don't match are undone and cost nothing.|The game ends after 25 moves.
T Matches near the bottom move more gems and start more chains.|Matching 4 or 5 at once is worth much more.
F What if no moves are left? A new board appears automatically.|How do chains score? The multiplier goes up by 1 with each step.
P Click the gems
M Tap the gems
B Match-3 puzzles took off on PCs in the 2000s and became one of the most popular casual styles on phones.
G Fans of light, sparkly puzzles.
## solitaire|Solitaire|Play Free Klondike Online|Sort the whole deck in classic Klondike
H Tap a card, then where to move it. Stack down in alternating colors and build each suit up from A.
V Klondike rules · draw one card
I Classic Klondike Solitaire. Sort seven columns of cards and build each suit from ace to king. Columns go down in alternating red and black, and only a king can fill an empty column.
S Tap a card to select it (with those below it), then tap a column.|Tap the deck at the top left to draw a card.|Tap a selected card again to send it to the foundation. Move all 52 to win.
T Open the columns with the most face-down cards first.|Don't empty a column unless you have a king for it.
F Which rules are used? Klondike, drawing one card, with unlimited passes through the deck.|Can every deal be won? No, some can't. Start a new game to reshuffle.
P Click a card, then where to move it
M Tap a card, then where to move it
B Solitaire has been played since at least the 19th century. In the 1990s it came with home computers and became one of the most-played computer games.
G Anyone who wants a calm card game for one.
## hap-game|Triple Match Mind Game|Find Sets of 3 by Shape and Color|Find three pictures that all match or all differ
H Pick three pictures whose shape, color and background are each all the same or all different. None left? Call it!
V 5 rounds · 60 seconds each · new board every time
I Nine pictures each have a shape (●▲■), a color and a background. Find three where every feature is either the same on all or different on all. When you think none are left, press "No more left!" for bonus points. In Korea this game is known as "Gyeol! Hap!".
S Tap three pictures. A match is +1; a mistake or a repeat is −1.|If you think none are left, call it: +3 if right, −1 if wrong.|Five rounds of 60 seconds each decide your score.
T Check one feature at a time. ●●▲ is neither all the same nor all different, so it fails.|Any two pictures need exactly one third picture. Just look for that one.
F How many matches are on a board? Between 2 and 6.|Is this the TV game? @tv
P Click pictures and the button
M Tap pictures and the button
B The all-same-or-all-different idea comes from 1970s card games. A Korean brain-survival TV show made it famous there.
G Pattern hunters and fans of brain-game shows.
## black-white|Black and White|Number Tile Mind Game vs Computer|Outguess your rival when only colors are shown
H Play a tile from 0 to 8. The higher number wins, but your rival sees only its color (even = black, odd = white).
V 9 rounds · first to 5 wins · the winner leads next
I You and the computer each hold tiles 0 to 8 and play one per round. The higher number wins, but only the color of a tile is revealed. Remember what has been played and work out what your rival has left.
S If you lead, play first; the computer sees only the color.|If the computer leads, look at its color and choose a tile.|First to 5 wins, or the most after 9 rounds. The numbers are revealed at the end.
T Throw away your 0 in a round you expect to lose.|Use the count of remaining black and white tiles to narrow things down.
F What if the numbers are equal? It's a draw and nobody scores.|Is this the TV game? @tv
P Click a tile
M Tap a tile
B Games like this, where you only see part of the picture, are called games of incomplete information. This one became well known through Korean TV.
G Fans of deduction and mind games.
## janggi12|12-Square Janggi|Mini Korean Chess with Drops|A tiny chess duel where captives switch sides
H Pick a piece and a square. Captured pieces join you and can be dropped on empty squares.
V 3 computer levels · promotion · win by entering
I A mini chess game on a 3×4 board with four kinds of piece: King (王), General (將), Minister (相) and Pawn (子). Captured pieces can be dropped back on your side, so the balance keeps shifting. Capture the enemy king, or get your king to the far row and survive one turn.
S Tap a green piece to see its moves in yellow.|Capture a piece to make it your captive. Tap it, then an empty square outside enemy territory, to drop it.|A pawn that reaches the far row is promoted (侯).
T The General moves straight and the Minister diagonally. Let them protect each other.|Drop captives near the enemy king for pressure.
F How do pieces move? Always one step: 王 in all 8 directions, 將 up, down, left and right, 相 diagonally, 子 forward, and 侯 in every direction except diagonally back.|Is this the TV game? @tv
P Click a piece, then a square
M Tap a piece, then a square
B Tiny chess games with drops let a full strategic battle fit into a few minutes. This one became popular through a Korean TV show.
G Players who want chess-like depth in a short game.
## indian-poker|Blind Poker|Forehead Card Bluffing Game|Everyone sees your card except you
H You see the computer's card but not your own. Read its bet, then call or fold.
V 15 rounds · 20 chips · penalty for folding a 10
I Each player holds a card on their forehead, so you see your rival's but not yours. The computer looks at your card and bets first. Does a big bet mean your card is low, or is it a bluff? Two sets of 1–10 are used, and folding a 10 costs 10 chips. The chips are only for play and have no money value.
S Both pay 1 chip and get a card.|The computer bets 0 to 3 chips. Call or fold.|If you call, the higher card takes the pot. It ends after 15 rounds or when someone runs out.
T If the computer's card is high and its bet is big, yours is probably low.|It bluffs sometimes, so think about which cards are gone.
F What is the 10 penalty? Folding the highest card, 10, costs 10 chips, so don't fold too easily.|Is real money involved? No. Chips are just a score and can't be bought or cashed out.
P Click Call or Fold
M Tap Call or Fold
B Also called blind man's bluff, this is an old party card game.
G People who like reading others and weighing the odds.
## minus-auction|Minus Auction|Card Passing Game vs 3 Rivals|Pay a chip to pass or take the minus card
H Take the card (minus points) or pay a chip to pass it on. The lowest score wins.
V 3 computer rivals · 24 cards · bonus for runs
I Players pass around cards worth −3 to −35. If you don't want the card, pay 1 chip to pass; someone will finally take it with all the chips on it. In a run of consecutive numbers only the lowest counts, so a bad card can turn into a good one.
S Taking a card also gets you its chips, and you decide first on the next one.|Passing costs 1 chip. With no chips, you must take the card.|At the end your score is cards minus chips. The lowest wins.
T Cards next to ones you own cost almost nothing, so wait for chips to pile up.|Save some chips so you aren't forced to take cards.
F How many chips do I start with? Eleven, like everyone else.|Is this the TV game? @tv
P Click Take or Pass
M Tap Take or Pass
B Passing minus cards with chips comes from a German card game of the early 2000s.
G Anyone who wants to practice a party-style bidding game alone.
## game31|Don't Say 31|Counting Game with a Winning Secret|Count up in turns and never be the one to say 31
H Take turns saying 1 to 3 numbers in order. Whoever says 31 loses.
V 3 computer levels · alternating first turn
I Two players count up from 1, saying one to three numbers each turn. The one who has to say 31 loses. It's a popular party game in Korea, but it is also a math game with a perfect strategy. The Hard computer knows it. Can you find it?
S Choose how many numbers to say, 1 to 3.|The computer continues.|Whoever says 31 loses, and the first turn alternates.
T If you say 30, you win. So which number should you say before that?|Hint: look for numbers that are 4 apart.
F What is the secret? Say 2, 6, 10, 14, 18, 22, 26 and 30. Whatever your rival says, make each pair of turns add up to 4.|Is going first bad? No. Start with "1, 2" and you can always win.
P Click a number button
M Tap a number button
B Mathematicians call this kind of game a Nim game. Working backward from the end reveals the winning plan.
G Anyone who loves finding a hidden strategy, and math classes.
## make-ten|Make 10|Free Four-Number Math Puzzle|Combine four numbers to make exactly 10
H Tap number → sign → number to calculate. Use all four numbers to make 10.
V Always solvable · 2 minutes of nonstop puzzles · see solutions
I Combine four random numbers with + − × ÷ to make exactly 10. Tap a number, a sign and another number, and they merge into the result. How many can you solve in 2 minutes?
S Tap a number, a sign, then another number.|Use the result again. If the last number is 10, you did it!|Undo when stuck, or skip (−10 seconds) to see a solution.
T Think of the last step first: 2×5, 9+1 or 12−2.|Fractions are fine along the way: 8 ÷ (1 − 1/5) = 10.
F Are there impossible puzzles? No. Each one is checked first.|Can I use fractions? Yes, as steps on the way.
P Click numbers and signs
M Tap numbers and signs
B Making a target from four numbers is loved around the world: people make 10 in Japan and 24 in China.
G Students sharpening mental math, and number puzzle fans.
## odd-even|Odd or Even Marbles|Marble Guessing Game vs Computer|Guess odd or even and win all the marbles
H Take turns hiding marbles and guessing. Guess right to win your bet; guess wrong and you lose it.
V 10 marbles each · 20 rounds · roles alternate
I One player hides some marbles in a hand, and the other guesses whether the number is odd or even. You and the computer take turns. Win all your rival's marbles! They are only a score and have no money value.
S Guessing: choose your bet, then odd or even.|Hiding: choose how many to hold, and the computer guesses.|It ends after 20 rounds or when someone has none left.
T The odds are 50-50, so how much you bet is what matters.|Bet small when ahead and big when behind.
F Does the computer cheat? No. It picks its marbles before you guess, and its own guesses are random.|What is the most I can bet? The smaller of the two marble counts.
P Click the buttons
M Tap the buttons
B Children have long played odd-or-even with coins, marbles and pebbles.
G Anyone who wants a light test of luck and nerve.
## 1to50|1 to 50|Free Number Tapping Speed Game|Tap 1 to 50 in order as fast as you can
H Tap from 1 in order on a 5×5 board. New numbers 26–50 appear as you go.
V Timed to 0.01 s · best time saved
I Tap the shuffled numbers from 1 to 50 in order. Each time you tap one of 1–25, a number from 26–50 takes its place, so you have to keep scanning.
S Press start to see 1–25 shuffled.|Tap in order from 1. A wrong tap flashes red.|Reach 50 to record your time.
T While tapping one number, look for the next.|Numbers from 26 up are blue, so they're easy to spot.
F What is a good time? Most people start at 40–60 seconds and get to about 20 with practice.|Where is my best saved? On this device.
P Click the numbers
M Tap the numbers
B This speed game was a smartphone hit in the early 2010s and is also used to practice visual attention.
G Friends who like racing each other's records.
## whack-mole|Mole Bop|Free Mole Tapping Reaction Game|Bop the moles before they hide
H Tap the moles that pop up. 🌟 Golden mole +3, 💣 bomb −3.
V 30 seconds · faster and faster · golden moles and bombs
I Tap the moles popping out of nine holes before they hide again. They get quicker over time. Golden moles are worth 3 points, but bombs take 3 away.
S You have 30 seconds.|A mole (🐹) is 1 point and a golden one (🌟) is 3.|A bomb (💣) costs 3.
T Watch the whole board and react to movement.|Bombs disappear if you just wait.
F Can children play? Yes. The rules are easy for everyone.|Does it work with a mouse? Yes, click instead of tapping.
P Click the moles
M Tap the moles
B Mole games began as arcade machines in 1970s Japan and became a fairground favorite.
G Families, and anyone letting off steam.
## stroop|Color Words|Free Stroop Effect Test Game|Pick the ink color, not the word
H If "RED" is written in blue, the answer is blue. A mistake costs 2 seconds.
V 30 seconds · 4 colors · keys 1–4
I A color's name appears in a different color, and you must choose the color you see, not the word you read. Your brain reads automatically, so it's much trickier than it sounds.
S A color word appears in another color.|Press the button for the text color.|+1 for each correct answer, −2 seconds for a mistake.
T Blur your focus slightly so you see the color, not the word.|On PC, the number keys are much faster.
F What is the Stroop effect? People respond more slowly when a word's meaning and color disagree. The psychologist J. R. Stroop described it in 1935.|Is it brain training? It uses attention and self-control, but please enjoy it just for fun.
P Press 1–4 or click
M Tap a color button
B Psychologists still use the Stroop task to study attention.
G Anyone who wants a quick mental test, or a laugh with friends.
## tap-speed|10-Second Tap Test|Free CPS Click Speed Test|How many times can you tap in 10 seconds?
H Tap the red button as many times as you can in 10 seconds. On PC, Space, Z and X work too.
V Shows clicks per second (CPS) · best result saved
I This finger-speed test counts how many times you tap in 10 seconds and shows your clicks per second live. Try alternating two fingers or two keys.
S Press start and 10 seconds begin.|Tap the button, or Space, Z or X.|Your total is recorded at the end.
T On a phone, alternate two fingers.|On PC, alternate Z and X.
F What is average? About 6–8 per second, or 60–80 in 10 seconds.|Can I hold a key down? Holding counts as only one.
P Click, or press Space, Z or X
M Tap the button
B Gamers call this a CPS test, short for clicks per second.
G Friends who need a quick contest.
## stack-tower|Stack Tower|Free One-Tap Block Stacking Game|Drop each floor at the perfect moment
H Tap when the moving floor is over the one below. Overhang is cut off; an exact match is Perfect!
V Speeds up · bonus for Perfect streaks
I Drop sliding blocks at the right moment to build a tall tower. Any overhang falls away, so the blocks get narrower. A Perfect keeps the full width, and a streak of them makes the block wider again.
S The first block slides back and forth.|Tap or press Space when it lines up.|Miss completely and it's over.
T Watch the corners and tap as they meet.|At high speed, tap just as the block turns around.
F How do I score? 1 point per floor, plus 1 for a Perfect.|Can blocks get wider? Yes, after three or more Perfects in a row.
P Press Space or click
M Tap the screen
B Stacking games are a classic one-button style where timing is everything.
G Fans of timing games that last a minute.
## simon|Color Sequence|Free Color and Sound Memory Game|Repeat the lights in the right order
H Four colors light up in order. Repeat them. Each round adds one more.
V Longer every round · with sounds
I Remember the order in which the red, green, blue and yellow buttons light up and sound, then repeat it. Each success adds one step and speeds things up. How far can you go?
S One color lights up.|Repeat the order.|One mistake ends the game, and your best round is saved.
T Say the colors in your head.|Remembering the pitch of the sounds helps too.
F Why is there no sound? Your device may be muted or the browser may block it. You can still play.|How far do people usually get? Often 8 to 12 rounds.
P Click the colors
M Tap the colors
B Copy-the-lights memory games became famous as electronic toys in the late 1970s.
G Anyone testing their memory, alone or with children.
## speed-math|Speed Math|Free 60-Second Mental Math Game|Solve as many sums as you can in 60 seconds
H Choose the right answer from four. Correct +1 s, wrong −3 s. It gets harder as you go.
V From adding and subtracting to multiplying and dividing
I Solve as many problems as you can in 60 seconds. It starts with two-digit addition and subtraction, then adds multiplication and division. Correct answers add a second and mistakes cost three, so accuracy wins.
S The 60 seconds begin.|Choose an answer (keys 1–4).|Your number of correct answers is recorded.
T Often you only need the last digit to pick the answer.|Careful solving beats fast guessing.
F What problems appear? Addition and subtraction, then multiplication and exact division.|Is it for children? It suits about age 9 and up.
P Press 1–4 or click
M Tap an answer
B Quick mental math uses working memory and speed, and it has long been part of school practice.
G Students, and anyone needing a mental warm-up.
## ten-seconds|Stop at 10 Seconds|Free Inner Clock Timing Game|Stop the hidden clock at exactly 10 seconds
H Stop when you feel exactly 10 seconds have passed. The clock hides after 3 seconds.
V Measured to 0.001 s · smallest gap saved
I Stop the watch at exactly 10 seconds without looking. You see the clock for the first 3 seconds, and after that you have only your own rhythm.
S Press start.|Press stop (or Space) when you feel 10 seconds have passed.|Your gap from 10 seconds is recorded.
T Count "one thousand one, one thousand two" to keep an even pace.|Match your rhythm to the clock in the first 3 seconds.
F What is a good result? Within 0.1 seconds is excellent.|Is it accurate on phones? Yes. It uses the browser's precise timer.
P Press Space or click
M Tap the button
B Our sense of time changes with mood: it drags when we're bored and flies when we're absorbed.
G Friends looking for a quick challenge.
## odd-color|Odd Color Out|Free Color Difference Vision Game|Find the one cell with a different shade
H Tap the cell that is slightly different. Cells multiply and the difference shrinks.
V 30 seconds · 2×2 to 8×8 · −3 s for a mistake
I One cell on the board has a slightly different shade. Find it to move on. Each level has more cells and a smaller difference. How far can you go in 30 seconds?
S The 30 seconds begin.|Tap the odd cell to go to the next level.|A mistake costs 3 seconds.
T Look at the whole board softly and the odd cell stands out.|A brighter screen helps.
F Is this a color-blindness test? No. It's just for fun and isn't a medical test.|Does my screen matter? Yes. Brightness and color settings change the difficulty.
P Click the cell
M Tap the cell
B Human eyes are very sensitive to brightness, and this game changes only the brightness a little.
G Anyone with a sharp eye for color.
## rps-rush|Rock Paper Scissors Rush|Win, Lose or Draw on Command|Follow the order: win, lose or draw!
H Look at the computer's hand and the order, then choose fast. A mistake costs 2 seconds.
V 30 seconds · random win, lose or draw orders
I The computer shows a hand and an order: win, lose or draw. Choose the right hand quickly. Winning is easy, but being told to lose makes your brain freeze for a moment.
S The 30 seconds begin.|Check the hand and the order, then choose (keys 1–3).|+1 if correct, −2 seconds if wrong.
T To lose, think of the hand that theirs beats. Against rock, choose scissors.|Use the color of the order to react faster.
F Can I use the keyboard? Yes: 1 rock, 2 scissors, 3 paper.|Can children play? Yes, they learn it quickly.
P Press 1–3 or click
M Tap a hand
B "Do as you're told" rock paper scissors is a popular party and TV warm-up in Korea and Japan.
G Groups who want to laugh together.
## number-memory|Number Memory|Free Digit Span Memory Test|Remember longer and longer numbers
H A number flashes and disappears. Type it. Each success adds a digit.
V Starts at 3 digits · longer numbers stay up longer
I Memorize the number on screen, then type it once it's gone. It starts at three digits and grows by one each time. Short-term memory is often said to hold about seven items. How many can you manage?
S A number appears briefly.|Type it and press OK.|A mistake ends the test and your longest number is saved.
T Split numbers into groups of 3 or 4, like a phone number.|Read them silently in your head.
F What is average? About 7 digits.|How do I type on a phone? The number pad opens by itself.
P Type and press Enter
M Use the number pad and tap OK
B In 1956 the psychologist George Miller wrote about "seven, plus or minus two" as the limit of what we hold in mind at once.
G Anyone testing their memory or warming up to study.
## keep-up|Keep It Up|Free Soccer Ball Juggling Game|Tap the ball and never let it drop
H Tap a falling ball to bounce it. Hit one side and it flies the other way. More balls arrive from 15 hits.
V Up to 3 balls · faster falls
I Keep a soccer ball in the air by tapping it. Where you hit it changes its direction, and extra balls join in at 15 and 40 hits.
S The ball begins to fall.|Tap it to bounce it up.|If any ball touches the ground, it's over.
T Hit just below the center to send it straight up.|With several balls, hit the lowest first.
F How do I play on PC? Click a ball, or press Space to hit the lowest one.|How do I score? One point per hit.
P Click a ball or press Space
M Tap a ball
B Juggling a ball without letting it drop is a basic soccer skill and an old game in itself.
G Soccer fans and players who like touch timing.
## capital-world|World Capitals Quiz|152 Countries, by Continent|How many world capitals do you know?
@quiz
I A geography quiz covering the capitals of 152 countries in Asia, Europe, Africa, the Americas and Oceania. Use the tabs to practice one region, name the country from its capital, or say which continent a country is in.
T Choices come from the same region, so think of the region first.|Practice your weakest continent with its own tab.
F How many countries are included? 152, with 10 random questions per round.|Can I practice only Europe or Asia? Yes, with the tabs above the quiz.|Why are some countries missing? Countries with several capitals, a capital being moved or a disputed one are left out so every question has one clear answer.
B Knowing countries with their capitals makes news and travel easier to follow. Notes explain common surprises, such as why Sydney is not Australia's capital.
G Geography fans, students and family quiz nights.
## proverb|Proverb Quiz|Complete Famous English Sayings|Finish the famous sayings
@quiz
I Read the beginning of a well-known English proverb and choose how it ends. After each answer you see the full saying and what it means in plain English.
T Many proverbs rhyme or balance two halves.|Think about the lesson the saying is trying to teach.
F Are the meanings explained? Yes, after every answer.|Is it good for English learners? Yes. These are sayings people really use, with simple explanations.
B Proverbs pack long experience into a few words. Many of these are hundreds of years old and still used every day.
G English learners, families and anyone who loves words.
## antonym|Opposites Quiz|Free Antonym Vocabulary Quiz|Choose the word with the opposite meaning
@quiz
I Choose the opposite of each English word, from everyday pairs like "wide" and "narrow" to trickier ones like "reveal" and "conceal".
T Use the word in a sentence, then ask what would make it untrue.|Watch for prefixes such as in-, im- and un-.
F How many pairs are there? {antonym}, with 10 in each round.|What level is it? From elementary school to adult, so there is something for everyone.
B Learning words in opposite pairs helps you remember both and understand each one more exactly.
G Students building vocabulary and English learners.
## spelling|Spelling Quiz|Commonly Misspelled English Words|Pick the correct spelling
@quiz
I Which is right: "separate" or "seperate"? Choose the correct spelling of English words that even fluent writers often get wrong.
T Break long words into parts: ac-com-mo-date.|Check for double letters first; that's where most mistakes hide.
F American or British spelling? American, though most of the words are spelled the same in both.|How many words are there? {spelling}, with 10 in each round.
B English borrowed words from many languages and kept their spelling, which is why sound and spelling often disagree.
G Students, writers and English learners.
## english-ko|Korean Vocabulary Quiz|Learn Basic Korean Words Free|Learn everyday Korean words in Hangul
@quiz
I Learn basic Korean words written in Hangul. See a Korean word and choose its English meaning, or switch tabs to find the Korean word for an English one. It's made for people who are starting to learn Korean and can read some Hangul.
T Read each Korean word aloud before you choose.|Words ending in 다 are the dictionary form of verbs: 기억하다 means "to remember".|Review missed words at the end, then play again.
F Do I need to read Hangul? A little helps. Hangul is a simple alphabet that many people learn to read in a few days.|How many words are there? {korean} everyday words, in both directions.
B Hangul was created in the 15th century under King Sejong so that everyone could learn to read. Letters are grouped into syllable blocks, such as 사과 (sa-gwa), "apple".
G Korean learners and fans of Korean music and drama.
## general-quiz|General Knowledge Quiz|Free Trivia: Food, Sports, Tech|Test your everyday knowledge
@quiz
I Ten quick questions on everyday facts, from science and art to geography. Tabs let you choose food, sports, or computers and IT.
T Rule out answers you know are wrong first.|Read the notes; similar facts often come up again.
F How many questions are there? {general} across four topics.|Is it suitable for children? Most questions suit older children and adults together.
B Trivia is fun because everyone knows something the others don't. All the questions are about facts that don't change from year to year.
G Quiz nights, classrooms and curious people.
## science-quiz|Science Quiz|Animals, Space and the Human Body|Fun science questions for curious minds
@quiz
I Test yourself on basic science, from atoms and light to magnets. Tabs offer animals, space and the human body.
T Picture the experiment or object in your mind.|Read the notes after each answer to learn why.
F How many questions are there? {science} across four topics.|What level is it? About upper elementary to middle school.
B The questions stick to well-established facts taught in school science. The body questions are general knowledge, not medical advice.
G Students and science fans of any age.
## world-history|World History Quiz|From Ancient Egypt to the 1900s|Travel through time in 10 questions
@quiz
I From the pyramids and ancient Rome to the Renaissance and the 20th century, choose the right person, place or year.
T Place events in order in your mind to rule out years.|Link people with the place they are known for.
F How many questions are there? {history}, with 10 in each round.|Are there explanations? Some answers include a short note.
B We chose major events and people that appear in world history textbooks in many countries.
G Students and history fans.
`;
