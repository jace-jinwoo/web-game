/** 영어 퀴즈 자료. 줄마다 `문제|정답|오답|오답|오답|해설` (영어권 공통 상식·관용구만 골랐어요) */
export { COUNTRIES } from "./countries.en";

export const TRIVIA: Record<string, string> = {
  "general-quiz": `
How many sides does a hexagon have?|6|5|7|8|"Hexa" comes from the Greek word for six.
Which color do you get by mixing blue and yellow paint?|Green|Purple|Orange|Brown
How many minutes are in a full day?|1,440|1,240|2,400|3,600|24 hours × 60 minutes = 1,440.
Which is the largest ocean on Earth?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean
Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Vincent van Gogh|Claude Monet|It hangs in the Louvre in Paris.
How many keys does a standard piano have?|88|76|96|108|52 white keys and 36 black keys.
Which instrument has 6 strings in its most common form?|Guitar|Violin|Cello|Ukulele|Violins, cellos and ukuleles usually have four.
What is the smallest prime number?|2|1|3|0|1 is not a prime number, and 2 is the only even prime.
Which country gave the Statue of Liberty to the United States?|France|United Kingdom|Spain|Italy
Which language has the most native speakers?|Mandarin Chinese|English|Spanish|Hindi|English has the most speakers in total, but not the most native speakers.
How many degrees are in a right angle?|90|45|180|360
Which month has the fewest days?|February|April|June|November|28 days, or 29 in a leap year.
What does a barometer measure?|Air pressure|Temperature|Humidity|Wind speed
Which river flows through London?|Thames|Seine|Danube|Rhine
How many strings does a standard violin have?|4|5|6|8|They are tuned to G, D, A and E.
Which planet is closest to the Sun?|Mercury|Venus|Mars|Earth
Who wrote "Romeo and Juliet"?|William Shakespeare|Charles Dickens|Jane Austen|Mark Twain
What is the Roman numeral for 50?|L|C|D|V|C is 100, D is 500 and V is 5.
Which is the largest hot desert in the world?|Sahara|Gobi|Kalahari|Mojave
What do you call a word that reads the same backward?|Palindrome|Synonym|Acronym|Homonym|For example, "level" and "noon".
How many years are in a century?|100|10|50|1,000
Which metal is liquid at room temperature?|Mercury|Lead|Tin|Zinc
What is the tallest mountain above sea level?|Mount Everest|K2|Kilimanjaro|Mont Blanc|It is about 8,849 m high.
Which composer continued to write music after losing his hearing?|Beethoven|Mozart|Bach|Chopin
How many squares are on a chessboard?|64|49|81|100|8 rows × 8 columns.
Which continent has no permanent residents?|Antarctica|Australia|Europe|South America|Only scientists and support staff stay there for a time.
What is the art of folding paper called?|Origami|Ikebana|Calligraphy|Mosaic
Which gas do plants take in for photosynthesis?|Carbon dioxide|Oxygen|Nitrogen|Helium
What is the longest side of a right triangle called?|Hypotenuse|Radius|Diameter|Tangent
Who developed the theory of relativity?|Albert Einstein|Isaac Newton|Galileo Galilei|Charles Darwin`,
  "food-quiz": `
What is the main ingredient of guacamole?|Avocado|Cucumber|Peas|Lettuce
Which country is sushi from?|Japan|China|Thailand|Vietnam
What are French fries made from?|Potatoes|Corn|Carrots|Wheat
Which spice is the most expensive by weight?|Saffron|Cinnamon|Pepper|Vanilla|It comes from the hand-picked stigmas of a crocus flower.
What is tofu made from?|Soybeans|Rice|Milk|Wheat
Which nut is used to make marzipan?|Almond|Walnut|Cashew|Peanut
What makes bread dough rise?|Yeast|Salt|Sugar|Oil|Yeast gives off carbon dioxide as it feeds on sugars.
Chocolate is made from the seeds of which plant?|Cacao|Coffee|Vanilla|Coconut
Which pasta is shaped like little bow ties?|Farfalle|Penne|Fusilli|Linguine|The name means "butterflies" in Italian.
What is hummus mainly made from?|Chickpeas|Lentils|Kidney beans|Peanuts
Which fruit is dried to make raisins?|Grapes|Plums|Figs|Apricots|Dried plums are prunes.
What is kimchi usually made with?|Napa cabbage|Seaweed|Beef|Noodles
Which cheese is traditionally used on pizza Margherita?|Mozzarella|Cheddar|Gouda|Brie
Paella comes from which country?|Spain|Mexico|Italy|Greece
What is the main ingredient of an omelet?|Eggs|Flour|Cheese|Potatoes
Which vitamin are oranges best known for?|Vitamin C|Vitamin A|Vitamin D|Vitamin K
Black tea and green tea come from the same plant. What makes them different?|How the leaves are oxidized|The color of the flowers|The size of the seeds|The kind of soil
Which vegetable is used to make sauerkraut?|Cabbage|Onion|Beetroot|Celery
What gives chili peppers their heat?|Capsaicin|Caffeine|Gluten|Lactose
Which grain is used to make popcorn?|Corn|Rice|Barley|Oats`,
  "sports-quiz": `
How many players from one team are on a soccer field?|11|9|10|12
How often are the Summer Olympic Games held?|Every 4 years|Every 2 years|Every 3 years|Every 5 years
How many rings are on the Olympic flag?|5|4|6|7
In which sport do you use a shuttlecock?|Badminton|Tennis|Squash|Table tennis
How long is a marathon?|42.195 km|40 km|21.0975 km|50 km|A half marathon is 21.0975 km.
How many points is a free throw worth in basketball?|1|2|3|4
In tennis, what is a score of zero called?|Love|Nil|Duck|Blank
How many players from one team are on a basketball court?|5|6|7|4
What is it called when a bowler knocks down all ten pins with the first ball?|Strike|Spare|Turkey|Split|A turkey is three strikes in a row.
In golf, what is one stroke under par called?|Birdie|Eagle|Bogey|Albatross|Two under par is an eagle.
Which swimming stroke is swum on your back?|Backstroke|Butterfly|Breaststroke|Freestyle
How many players from one team are on a volleyball court?|6|5|7|8
What color card sends a soccer player off?|Red|Yellow|Blue|Green
In which sport would you perform a slam dunk?|Basketball|Volleyball|Handball|Water polo
How many holes are in a standard round of golf?|18|9|12|24
Which sport is played at Wimbledon?|Tennis|Cricket|Rugby|Golf
In baseball, how many strikes make an out?|3|2|4|5
Which martial art developed in Korea is known for its kicks?|Taekwondo|Judo|Karate|Kendo
What do you call three goals scored by one player in a match?|Hat trick|Double|Grand slam|Triple crown
Which race is run by a team of four passing a baton?|Relay|Hurdles|Steeplechase|Decathlon`,
  "it-quiz": `
How many bits are in one byte?|8|4|16|32
What does "www" stand for?|World Wide Web|Wide World Web|Web World Wide|World Web Wide
Which part is often called the "brain" of a computer?|CPU|Monitor|Keyboard|Speaker
Which number system do computers use?|Binary|Decimal|Roman numerals|Base 60|Binary uses only 0 and 1.
What does USB stand for?|Universal Serial Bus|United System Board|Universal System Button|User Serial Base
Which of these is an image file format?|PNG|MP3|TXT|WAV
What is a mistake in a computer program called?|Bug|Patch|Cookie|Cache
What does the shortcut Ctrl+Z usually do?|Undo|Paste|Print|Save
Which symbol separates the user name from the domain in an email address?|@|#|&|%
What does "HTML" describe?|The structure of web pages|The speed of a network|The size of a screen|The strength of Wi-Fi
Which memory is cleared when a computer is turned off?|RAM|SSD|Hard disk|USB flash drive
What is the main job of a firewall?|Blocking unwanted network traffic|Cooling the computer|Making files smaller|Charging the battery
What does "AI" stand for?|Artificial Intelligence|Automatic Internet|Advanced Interface|Active Input
What does GPS help you find?|Your location|Your password|Your files|Your contacts
Which device puts documents on paper?|Printer|Scanner|Router|Webcam
What does "PDF" stand for?|Portable Document Format|Public Data File|Personal Document Folder|Printed Digital Form
What is an email message sent to trick you into giving away passwords called?|Phishing|Streaming|Syncing|Buffering
About how many megabytes are in a gigabyte?|1,000|10|100|1,000,000|1,000 in decimal units, or 1,024 in binary counting.
What does an app need to be able to use your camera?|Permission|A faster screen|More storage|A new battery
What is saving files on servers over the internet called?|Cloud storage|Hard copy|Screen sharing|Overclocking`,
  "science-quiz": `
What is the chemical symbol for water?|H₂O|CO₂|O₂|NaCl
At what temperature does water boil at sea level?|100°C|90°C|80°C|120°C|That is 212°F.
What force pulls objects toward the Earth?|Gravity|Friction|Magnetism|Buoyancy
Which gas makes up most of Earth's air?|Nitrogen|Oxygen|Carbon dioxide|Argon|About 78% is nitrogen and 21% is oxygen.
What is the center of an atom called?|Nucleus|Electron|Shell|Molecule
Which is the hardest natural material?|Diamond|Gold|Iron|Quartz
What is the chemical symbol for gold?|Au|Ag|Go|Gd|It comes from the Latin word "aurum". Ag is silver.
What type of energy is stored in a stretched rubber band?|Elastic energy|Sound energy|Nuclear energy|Light energy
What do we call animals that eat only plants?|Herbivores|Carnivores|Omnivores|Predators
Which travels faster?|Light|Sound|A jet plane|A rocket|That's why you see lightning before you hear thunder.
What is table salt made of?|Sodium and chlorine|Carbon and oxygen|Iron and sulfur|Hydrogen and helium
What do you call a change from liquid to gas?|Evaporation|Freezing|Melting|Condensation
Which scale measures how acidic something is?|pH scale|Richter scale|Beaufort scale|Mohs scale
What part of a plant takes in water from the soil?|Roots|Petals|Leaves|Seeds
Which simple machine is a seesaw?|Lever|Pulley|Wedge|Screw
What do bees collect to make honey?|Nectar|Dew|Sap|Seeds
Which lens makes things look bigger?|Convex lens|Concave lens|Flat glass|Frosted glass
What is molten rock called when it reaches the surface?|Lava|Magma|Granite|Basalt|Below the surface it is called magma.
What unit measures electric current?|Ampere|Volt|Watt|Ohm
What colors light when it passes through a prism?|It splits into a rainbow|It turns black|It turns green only|It disappears
What is the lightest chemical element?|Hydrogen|Helium|Oxygen|Carbon
Which material is attracted to a magnet?|Iron|Wood|Glass|Copper
What do we call molecules that carry genetic information?|DNA|Starch|Glucose|Calcium
What makes ice float on water?|Ice is less dense than water|Ice is colder than water|Ice is heavier than water|Ice contains salt`,
  "animal-quiz": `
What is the largest animal in the world?|Blue whale|African elephant|Giraffe|Whale shark
What is the fastest land animal over a short distance?|Cheetah|Lion|Horse|Ostrich
How many legs does a spider have?|8|6|10|12
What is a baby kangaroo called?|Joey|Cub|Calf|Kid
Which mammal can truly fly?|Bat|Flying squirrel|Lemur|Koala|Flying squirrels glide but do not fly.
What is the tallest animal?|Giraffe|Elephant|Camel|Ostrich
How many hearts does an octopus have?|3|1|2|8
What do giant pandas mostly eat?|Bamboo|Fish|Honey|Nuts
Which bird cannot fly but swims very well?|Penguin|Pelican|Seagull|Swan
What do you call an animal active at night?|Nocturnal|Diurnal|Aquatic|Migratory
What is a group of lions called?|Pride|Pack|Herd|Flock
Which animal carries its young in a pouch?|Koala|Monkey|Beaver|Rabbit
What does a caterpillar become?|Butterfly or moth|Beetle|Dragonfly|Spider
Which animal is known for changing its skin color?|Chameleon|Crocodile|Tortoise|Hedgehog
Which bird lays the largest eggs?|Ostrich|Eagle|Emu|Goose
How do fish breathe in water?|Gills|Lungs|Fins|Scales
Which of these is a mammal?|Dolphin|Shark|Tuna|Seahorse
What covers a hedgehog's back?|Spines|Feathers|Scales|Shell
Where do polar bears live in the wild?|The Arctic|Antarctica|The Alps|The Himalayas
Which insect makes its own light?|Firefly|Ladybug|Cricket|Grasshopper`,
  "space-quiz": `
Which planet is known as the Red Planet?|Mars|Venus|Jupiter|Saturn
What is the largest planet in the solar system?|Jupiter|Saturn|Neptune|Earth
What is at the center of the solar system?|The Sun|Earth|The Moon|Jupiter
Which planet has the most famous and visible rings?|Saturn|Mars|Venus|Mercury
Who was the first person to walk on the Moon?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|John Glenn|July 1969, on Apollo 11.
Who was the first person in space?|Yuri Gagarin|Neil Armstrong|Valentina Tereshkova|Alan Shepard|April 1961.
What is our galaxy called?|Milky Way|Andromeda|Orion|Triangulum
About how long does Earth take to go around the Sun?|365 days|30 days|100 days|1,000 days
What causes day and night on Earth?|Earth spinning on its axis|The Moon moving|The Sun moving around Earth|Clouds
What happens in a solar eclipse?|The Moon blocks the Sun|Earth blocks the Moon|The Sun goes out|Venus blocks the Moon
Which is the hottest planet on average?|Venus|Mercury|Mars|Jupiter|Its thick atmosphere traps heat.
How many planets are in the solar system?|8|7|9|10|Pluto has been a dwarf planet since 2006.
What is a "shooting star"?|A bit of space rock burning up|A dying star|A fast planet|A satellite
Which star is closest to Earth?|The Sun|Sirius|Polaris|Proxima Centauri
What natural satellite goes around Earth?|The Moon|Titan|Europa|Phobos
What are the dents on the Moon's surface called?|Craters|Dunes|Canyons|Reefs
About how long does sunlight take to reach Earth?|8 minutes|8 seconds|8 hours|8 days
Which planet spins on its side?|Uranus|Earth|Mars|Mercury
What pulls so strongly that even light can't escape?|A black hole|A comet|A nebula|A moon
What is a tool for looking at distant stars called?|Telescope|Microscope|Periscope|Stethoscope`,
  "body-quiz": `
What is the largest organ of the human body?|Skin|Liver|Heart|Brain
How many bones does an adult usually have?|206|106|306|406
Which organ pumps blood?|Heart|Lungs|Liver|Kidney
How many teeth do adults have, counting wisdom teeth?|32|28|30|36
Where is the smallest bone in the body?|In the ear|In the nose|In the finger|In the toe|It is the stapes.
Which organs do we breathe with?|Lungs|Kidneys|Stomach|Liver
Which blood cells carry oxygen?|Red blood cells|White blood cells|Platelets|Nerve cells
What is the colored part of the eye called?|Iris|Pupil|Retina|Lens
Which bone protects the brain?|Skull|Rib|Spine|Pelvis
What is the longest bone in the body?|Thigh bone|Shin bone|Upper arm bone|Rib
Where does most food get absorbed?|Small intestine|Stomach|Mouth|Esophagus
Which vitamin does skin make in sunlight?|Vitamin D|Vitamin C|Vitamin B12|Vitamin K
Which organ filters blood to make urine?|Kidney|Heart|Lung|Pancreas
How many chambers does the human heart have?|4|2|3|5
What carries messages between the brain and the body?|Nerves|Muscles|Bones|Hair
What are hair and nails made of?|Keratin|Calcium|Cellulose|Iron
What is normal body temperature close to?|37°C|30°C|42°C|45°C|About 98.6°F.
Which muscle helps you breathe?|Diaphragm|Biceps|Calf|Triceps
How many senses are in the traditional list?|5|3|4|8|Sight, hearing, smell, taste and touch.
What is the main job of white blood cells?|Fighting germs|Carrying oxygen|Digesting food|Storing fat`,
  "world-history": `
In which country were the ancient pyramids of Giza built?|Egypt|Greece|Iraq|Mexico
Where did the ancient Olympic Games begin?|Greece|Italy|Egypt|Turkey
Which wall was built across northern China over many centuries?|The Great Wall|Hadrian's Wall|The Berlin Wall|The Western Wall
In what year did World War II end?|1945|1918|1939|1950
Who reached the Americas in 1492 while sailing for Spain?|Christopher Columbus|Ferdinand Magellan|Vasco da Gama|Marco Polo
Which city was buried by Mount Vesuvius in AD 79?|Pompeii|Athens|Carthage|Troy
Who led the salt march in India in 1930?|Mahatma Gandhi|Nelson Mandela|Martin Luther King Jr.|Winston Churchill
Who developed printing with movable metal type in Europe in the 1400s?|Johannes Gutenberg|Isaac Newton|James Watt|Galileo Galilei
In what year did the Berlin Wall fall?|1989|1961|1979|1999
Which empire built Machu Picchu?|Inca|Aztec|Roman|Ottoman
Which ship sank after hitting an iceberg in 1912?|Titanic|Lusitania|Mayflower|Endeavour
Who was the first emperor of Rome?|Augustus|Nero|Hadrian|Constantine
What was the network of trade routes between China and the Mediterranean called?|Silk Road|Amber Road|Appian Way|Spice Bridge
In which country did the Industrial Revolution begin?|Britain|France|Germany|Japan
In what year was the French Revolution's storming of the Bastille?|1789|1689|1815|1848
Who became South Africa's first Black president in 1994?|Nelson Mandela|Desmond Tutu|Kofi Annan|Haile Selassie
Which disease was called the Black Death?|Plague|Smallpox|Cholera|Malaria
Which stone helped scholars read Egyptian hieroglyphs?|Rosetta Stone|Stone of Scone|Blarney Stone|Moonstone
Whose expedition first sailed around the world?|Magellan's|Columbus's|Cook's|Drake's|Magellan died on the way; Elcano brought the ship home in 1522.
Which brothers made the first powered airplane flight in 1903?|Wright brothers|Grimm brothers|Lumière brothers|Montgolfier brothers
Which founder's empire became the largest connected land empire in history?|Genghis Khan|Napoleon|Julius Caesar|Alexander the Great
In what year did World War I begin?|1914|1905|1918|1939
Which art and learning movement began in Italy around the 1300s?|Renaissance|Romanticism|Cubism|Impressionism
Which international organization was founded in 1945 to keep the peace?|United Nations|European Union|NATO|Red Cross`,
};

/** 앞부분|뒷부분|뜻 */
export const PROVERBS = `
A stitch in time|saves nine|Fixing a small problem early prevents a bigger one.
Actions speak|louder than words|What you do matters more than what you say.
Don't judge a book|by its cover|You can't know something from its looks alone.
The early bird|catches the worm|Those who start early have an advantage.
When in Rome,|do as the Romans do|Follow the customs of the place you visit.
Two heads are|better than one|People solve problems better together.
Practice makes|perfect|You improve by doing something again and again.
Better late|than never|Doing something late is better than not doing it.
Birds of a feather|flock together|Similar people tend to spend time together.
Don't put all your eggs|in one basket|Don't risk everything on a single plan.
The grass is always greener|on the other side|Other people's situations often seem better than they are.
Every cloud has|a silver lining|There is something good in every bad situation.
Rome wasn't built|in a day|Important things take time.
A picture is worth|a thousand words|An image can explain more than a long description.
Look before|you leap|Think carefully before you act.
Too many cooks|spoil the broth|Too many people on one job can ruin it.
You can't teach an old dog|new tricks|It is hard to change long-standing habits.
Where there's smoke,|there's fire|Rumors often have some truth behind them.
An apple a day|keeps the doctor away|Healthy habits help you stay well.
The pen is|mightier than the sword|Words can have more power than force.
Let sleeping dogs|lie|Don't stir up a problem that is quiet.
Honesty is|the best policy|It is always better to tell the truth.
Curiosity killed|the cat|Being too nosy can lead to trouble.
When the cat's away,|the mice will play|People misbehave when no one is watching.
You can lead a horse to water,|but you can't make it drink|You can offer help, but you can't force people to take it.
All that glitters|is not gold|Things that look valuable are not always so.
Don't count your chickens|before they hatch|Don't rely on something before it happens.
Necessity is|the mother of invention|Needing something pushes people to find a solution.
Slow and steady|wins the race|Constant effort beats hasty speed.
There's no place|like home|Home is the most comfortable place.
Out of sight,|out of mind|We forget things we don't see.
Absence makes|the heart grow fonder|Being apart makes people care more.
Easy come,|easy go|Things gained easily are lost easily.
If it ain't broke,|don't fix it|Leave things alone when they already work.
Many hands make|light work|Work is easier when people share it.
Beauty is in|the eye of the beholder|Different people find different things beautiful.
It's no use crying|over spilled milk|There's no point regretting what can't be undone.
Beggars can't|be choosers|When you depend on others, you take what is offered.
Kill two birds|with one stone|Achieve two things with one action.
Strike while|the iron is hot|Act while the opportunity is there.
`;

export const ANTONYMS = `
ancient|modern
expand|shrink
generous|stingy
victory|defeat
arrive|depart
brave|cowardly
strong|weak
shallow|deep
increase|decrease
success|failure
accept|reject
always|never
artificial|natural
guilty|innocent
maximum|minimum
temporary|permanent
optimist|pessimist
polite|rude
public|private
rare|common
rough|smooth
simple|complicated
tight|loose
vertical|horizontal
wide|narrow
borrow|lend
build|destroy
cheap|expensive
dawn|dusk
entrance|exit
floor|ceiling
humid|dry
include|exclude
import|export
junior|senior
knowledge|ignorance
lazy|hardworking
loud|quiet
majority|minority
noisy|silent
odd|even
patient|impatient
praise|criticize
question|answer
raise|lower
remember|forget
sharp|dull
sink|float
urban|rural
visible|invisible
wealthy|poor
wisdom|foolishness
ascend|descend
attack|defend
bright|dim
flexible|rigid
fresh|stale
gradual|sudden
humble|arrogant
reveal|conceal
`;

/** 바른 철자|틀린 철자|틀린 철자|틀린 철자 */
export const SPELLING = `
accommodate|accomodate|acommodate|acomodate
necessary|neccessary|necesary|neccesary
separate|seperate|seperete|separete
definitely|definately|definitly|defiantely
embarrass|embarass|embarras|emberrass
receive|recieve|receeve|receve
beginning|begining|beggining|beginnig
calendar|calender|calander|calendor
occurred|occured|ocurred|occurrd
restaurant|restaraunt|restaurent|resturant
rhythm|rythm|rhythem|rythym
Wednesday|Wensday|Wednsday|Wedensday
February|Febuary|Februry|Feburary
library|libary|librery|liberry
surprise|suprise|surprize|supprise
tomorrow|tommorow|tommorrow|tomorow
weird|wierd|weerd|wiered
friend|freind|frend|friand
neighbor|nieghbor|neighber|nehibor
government|goverment|govermant|governmant
environment|enviroment|enviornment|environmint
business|buisness|busness|bussiness
beautiful|beutiful|beautifull|beatiful
believe|beleive|beleve|belive
disappear|dissapear|disapear|dissappear
immediately|immediatly|imediately|immedietely
independent|independant|indipendent|independint
knowledge|knowlege|knowledg|knowladge
licorice|licorish|likorice|licorise
mischievous|mischievious|mischeivous|mischevous
occasion|ocassion|occassion|ocasion
parallel|paralel|parrallel|parallell
privilege|priviledge|privelege|privilige
pronunciation|pronounciation|pronunsiation|pronuncation
questionnaire|questionaire|questionnare|questionarre
recommend|recomend|reccommend|reccomend
schedule|scedule|shedule|schedual
successful|succesful|successfull|sucessful
twelfth|twelth|twelvth|twelfeth
vacuum|vaccum|vacume|vaccuum
`;

export const NOTES: Record<string, string> = {
  Australia: "Sydney and Melbourne are bigger, but the planned city of Canberra was built as the capital.",
  Canada: "Toronto is the largest city, but the capital is Ottawa.",
  Brazil: "The capital moved from Rio de Janeiro to the planned city of Brasília in 1960.",
  Türkiye: "Istanbul is the largest city, but Ankara has been the capital since 1923.",
  Myanmar: "The capital moved from Yangon to Naypyidaw in 2006.",
  Kazakhstan: "The capital moved from Almaty in 1997 and took the name Astana again in 2022.",
  Nigeria: "Lagos is the largest city, but the capital moved to Abuja in 1991.",
  Switzerland: "Zurich and Geneva are better known, but the federal government sits in Bern.",
  "New Zealand": "Auckland is the largest city, but the capital is Wellington.",
  "United States": "New York is the largest city, but the capital is Washington, D.C.",
  Morocco: "Casablanca is the largest city, but the capital is Rabat.",
  Vietnam: "Ho Chi Minh City is the largest city, but the capital is Hanoi.",
  Netherlands: "Amsterdam is the constitutional capital; the government sits in The Hague.",
};
/** ENGLISH(words.ts)의 영어 낱말을 그대로 뜻으로 써요 */
export const MEANING: string[] | null = null;
export const IDIOMS = "";
export const T = {
  continents: { asia: "Asia", europe: "Europe", africa: "Africa", na: "North America", sa: "South America", oceania: "Oceania" } as Record<string, string>,
  capital: (n: string) => `What is the capital of ${/^(United|Netherlands|Philippines|Maldives|Bahamas|Gambia|Seychelles|Solomon|Republic|Dominican|DR )/.test(n) ? `the ${n}` : n}?`,
  reverse: (c: string) => `Which country's capital is ${c}?`,
  continent: (n: string) => `Which continent is ${/^(United|Netherlands|Philippines|Maldives|Bahamas|Gambia|Seychelles|Solomon|Republic|Dominican|DR )/.test(n) ? `the ${n}` : n} in?`,
  proverb: (f: string) => `Complete the proverb: "${f} ______"`,
  antonym: (w: string) => `What is the opposite of "${w}"?`,
  spelling: "Which spelling is correct?",
  right: (w: string) => `Correct spelling: ${w}`,
  meaning: (w: string) => `What does '${w}' mean in English?`,
  word: (w: string) => `How do you say '${w}' in Korean?`,
  idiom: (w: string) => w,
  idiomWord: (m: string) => m,
};
