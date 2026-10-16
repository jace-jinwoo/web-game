export type Question = { id: string; text: string };
export type Item = { name: string; yes: string[] };
export type Category = {
  key: string;
  name: string;
  emoji: string;
  questions: Question[];
  items: Item[];
};

/**
 * 데이터 작성 규칙
 *  - 질문: 한 줄에 "id|질문"
 *  - 정체: 한 줄에 "이름|예 가 되는 질문 id들(공백으로 구분)"  (적지 않은 질문은 모두 "아니요")
 *  - 서로 다른 정체는 반드시 "예" 조합이 달라야 해요. (scripts/check-data.ts 가 검사해 줘요)
 */

const ANIMAL_Q = `
l4|다리가 네 개인가요?
l6|다리가 여섯 개 이상인가요?
l8|다리가 여덟 개인가요?
l0|다리가 없나요?
fly|날 수 있나요?
sea|바다에서 살거나 바다에서 먹이를 구하나요?
mam|새끼에게 젖을 먹이는 포유류인가요?
bird|새인가요?
ins|곤충인가요?
fish|물고기인가요?
egg|알을 낳아 번식하나요?
pet|집에서 반려동물로 흔히 키우나요?
farm|농장에서 가축으로 기르나요?
wild|주로 야생에서 사나요?
big|몸집이 어른 사람보다 확실히 큰가요?
small|한 손에 올라갈 만큼 작나요?
spot|몸에 줄무늬나 얼룩무늬가 뚜렷한가요?
hiber|겨울잠을 자나요?
carn|다른 동물을 잡아먹는 육식을 주로 하나요?
herb|풀이나 나뭇잎, 열매를 주로 먹나요?
hot|더운 지방(열대·사막)에 사는 것으로 유명한가요?
cold|추운 지방에 사는 것으로 유명한가요?
horn|뿔이나 엄니가 있나요?
shell|단단한 껍데기가 있나요?
night|밤에 활발히 활동하는 것으로 유명한가요?
jump|폴짝폴짝 뛰어다니나요?
flower|꽃의 꿀을 먹거나 꽃가루를 옮기나요?
sting|침으로 쏘나요?
tail|길고 풍성한 꼬리가 특징인가요?
show|수족관 공연으로 유명한가요?
wool|털을 깎아 옷감이나 이불을 만드나요?
neck|목이 유난히 긴가요?
`;

const ANIMAL_I = `
강아지|l4 mam pet
고양이|l4 mam pet carn
토끼|l4 mam pet herb jump
햄스터|l4 mam pet small
다람쥐|l4 mam wild small spot hiber herb tail
너구리|l4 mam wild night
사자|l4 mam wild big carn hot
호랑이|l4 mam wild big carn spot
코끼리|l4 mam wild big herb hot horn
기린|l4 mam wild big herb hot spot neck
얼룩말|l4 mam wild big herb hot spot
하마|l4 mam wild big herb hot
곰|l4 mam wild big hiber
판다|l4 mam wild big herb
늑대|l4 mam wild carn
여우|l4 mam wild tail
사슴|l4 mam wild herb horn
소|l4 mam farm big herb horn
말|l4 mam farm big herb
돼지|l4 mam farm
양|l4 mam farm herb wool
염소|l4 mam farm herb horn
닭|bird egg farm
오리|bird egg farm fly
독수리|bird egg wild fly carn
참새|bird egg wild fly small
앵무새|bird egg pet fly
부엉이|bird egg wild fly carn night
펭귄|bird egg wild sea cold
고래|l0 mam sea wild big
돌고래|l0 mam sea wild big show
연어|l0 fish egg sea wild
금붕어|l0 fish egg pet small
문어|l6 l8 egg sea wild
오징어|l6 egg sea wild
해파리|l0 sea wild
개구리|l4 egg wild small hiber jump
뱀|l0 egg wild hiber carn
악어|l4 egg wild big carn hot
거북이|l4 egg shell
달팽이|l0 egg wild small shell herb
나비|ins l6 fly egg wild small flower
잠자리|ins l6 fly egg wild small carn
메뚜기|ins l6 fly egg wild small herb jump
매미|ins l6 fly egg wild small
개미|ins l6 egg wild small
거미|l6 l8 egg wild small carn
박쥐|mam fly wild small night
벌|ins l6 fly egg wild small flower sting
`;

const FOOD_Q = `
kor|한식인가요?
chn|중화요리인가요?
jpn|일본에서 유래한 음식인가요?
wst|서양에서 유래한 음식인가요?
soup|국물이 있나요?
rice|밥이 들어가나요?
noo|면이나 당면이 들어가나요?
dough|밀가루 반죽(빵·피)이 중심인가요?
meat|고기가 핵심 재료인가요?
chick|닭고기가 들어가나요?
sea|생선·해산물이 핵심 재료인가요?
veg|채소가 핵심 재료인가요?
sweet|달콤한 음식인가요?
spicy|매운맛이 나나요?
fried|기름에 튀기나요?
grill|불이나 오븐에 구워서 만드나요?
cold|차갑게 먹나요?
egg|달걀이 핵심 재료인가요?
snack|간식이나 디저트로 먹나요?
street|길거리 음식으로 유명한가요?
drink|마시는 음료인가요?
fer|발효 음식인가요?
hand|손으로 들고 먹나요?
holiday|명절이나 특별한 날에 먹는 음식으로 유명한가요?
bean|콩이나 팥이 중요한 재료인가요?
chew|쫀득쫀득 씹히나요?
cheese|치즈가 들어가나요?
bone|뼈가 붙어 있나요?
sauce|양념에 재워 두나요?
`;

const FOOD_I = `
김치찌개|kor soup spicy fer
된장찌개|kor soup fer bean veg
순두부찌개|kor soup spicy bean
미역국|kor soup sea holiday
삼계탕|kor soup meat chick bone
설렁탕|kor soup meat bone
불고기|kor meat grill sauce
갈비|kor meat grill sauce bone
삼겹살|kor meat grill
비빔밥|kor rice veg
김밥|kor rice hand
주먹밥|rice hand
볶음밥|rice
오므라이스|jpn rice egg
떡볶이|kor spicy street chew snack
순대|kor meat street
라면|soup noo spicy
짜장면|chn noo
짬뽕|chn noo soup spicy sea
탕수육|chn meat fried sweet
만두|chn dough meat hand
냉면|kor noo soup cold
칼국수|kor noo soup dough
수제비|kor soup dough
잡채|kor noo veg holiday
우동|jpn noo soup
초밥|jpn rice sea cold hand
돈가스|jpn meat fried
스파게티|wst noo
피자|wst dough grill cheese
햄버거|wst meat dough hand
샌드위치|wst dough hand
핫도그|wst meat fried hand street snack
치킨|meat chick fried
샐러드|wst veg cold
스테이크|wst meat grill
토스트|wst dough grill egg hand
팝콘|wst snack hand
감자튀김|wst veg fried snack hand
아이스크림|wst sweet cold snack
케이크|wst sweet grill snack egg dough
쿠키|wst sweet grill snack dough hand
초콜릿|wst sweet snack hand
붕어빵|street snack sweet bean dough hand grill
호떡|kor street snack sweet dough hand
송편|kor holiday chew snack sweet
인절미|kor chew snack sweet bean
식혜|kor drink sweet cold rice
수정과|kor drink sweet cold
요구르트|wst drink fer sweet cold
김치|kor fer veg
두부|kor bean
계란말이|kor egg
팥빙수|sweet cold snack bean
식빵|wst dough grill
`;

const THING_Q = `
elec|전기로 작동하나요?
home|집 안에서 주로 쓰나요?
wear|몸에 입거나 착용하나요?
head|머리나 얼굴에 쓰나요?
onhand|손에 끼나요?
onfoot|발에 신나요?
neck|목에 두르나요?
write|글씨를 쓰거나 그릴 때 쓰나요?
screen|화면이 있나요?
key|글자 자판이 있나요?
metal|금속이 주된 재료인가요?
wheel|바퀴가 달려 있나요?
ride|사람이 타는 물건인가요?
many|여러 사람이 함께 타나요?
rail|철로 위를 달리나요?
fly|하늘을 나나요?
pedal|발로 페달을 밟아 움직이나요?
carry|가방에 넣어 들고 다닐 만큼 작나요?
glass|유리가 중요한 부분인가요?
kitchen|주방에서 쓰나요?
furn|가구인가요?
sit|앉는 데 쓰나요?
sleep|잠잘 때 쓰나요?
cover|몸에 덮나요?
time|시간이나 날짜를 알려주나요?
wall|벽에 걸거나 설치하나요?
rain|비 오는 날 쓰나요?
cut|무언가를 자르는 데 쓰나요?
read|읽는 물건인가요?
sound|소리를 내는 것이 주된 기능인가요?
toy|장난감이나 놀이 용품인가요?
cloth|천이나 섬유로 만들었나요?
school|학교에서 자주 쓰나요?
bath|욕실에서 쓰나요?
light|불빛을 내나요?
paper|종이로 만들었나요?
wash|빨래나 청소에 쓰나요?
suck|먼지를 빨아들이나요?
call|멀리 있는 사람과 통화하나요?
lock|잠그고 여는 데 쓰나요?
hit|못을 박거나 두드리나요?
kick|발로 차고 노나요?
air|공기를 넣어 부풀리나요?
cool|시원한 바람을 내나요?
`;

const THING_I = `
스마트폰|elec screen carry call
텔레비전|elec home screen
컴퓨터|elec screen key
카메라|elec carry glass
냉장고|elec home kitchen metal
전자레인지|elec home kitchen
세탁기|elec home wash
청소기|elec home wash suck
선풍기|elec home cool
에어컨|elec home cool wall
전구|elec glass light
손전등|elec carry light
라디오|elec carry sound
전화기|elec home call
시계|time
달력|time paper wall
거울|glass home
안경|wear glass head
모자|wear cloth head
장갑|wear cloth onhand
양말|wear cloth onfoot
신발|wear onfoot
목도리|wear cloth neck
우비|wear cloth rain
우산|rain carry
연필|write school carry
지우개|school carry
공책|write paper school
책|read paper carry school
가위|cut metal school carry
칼|cut metal kitchen
책상|furn school home
의자|furn school home sit
소파|furn home sit
침대|furn home sleep
이불|home sleep cloth cover
베개|home sleep cloth
칫솔|bath carry
비누|bath
수건|bath cloth
자전거|wheel ride metal pedal
자동차|wheel ride metal
버스|wheel ride metal many
기차|wheel ride metal many rail
비행기|ride metal many fly
풍선|toy air
공|toy air kick
인형|toy cloth
열쇠|metal carry lock
자물쇠|metal lock
망치|metal hit
호루라기|sound carry
종|sound metal
지갑|carry
`;

const JOB_Q = `
hosp|병원에서 일하나요?
heal|사람을 치료하거나 돌보나요?
school|학교 같은 교육기관에서 일하나요?
teach|가르치는 일을 하나요?
out|주로 야외에서 일하나요?
uniform|정해진 제복을 입나요?
night|밤샘이나 교대 근무가 많나요?
food|음식을 다루나요?
bread|빵이나 과자를 만드나요?
art|그림·음악·연기 같은 예술 활동을 하나요?
stage|무대나 방송에 서나요?
sing|노래를 부르나요?
write|글을 쓰나요?
news|뉴스를 전하나요?
car|자동차나 탈것을 다루나요?
sky|하늘이나 우주와 관련 있나요?
law|법과 관련된 일을 하나요?
judge|재판에서 판결을 내리나요?
safety|사람들의 안전을 지키나요?
fire|불과 관련된 일을 하나요?
build|건물이나 물건을 만드나요?
tool|도구를 들고 몸으로 직접 만드나요?
animal|동물과 함께 일하나요?
plant|땅이나 식물과 관련 있나요?
sea|바다와 관련 있나요?
sci|실험이나 연구를 하나요?
comp|컴퓨터로 주로 일하나요?
sport|운동 경기를 직업으로 하나요?
hair|머리카락이나 외모를 꾸며 주나요?
money|돈을 다루나요?
cloth|옷과 관련 있나요?
delivery|물건이나 편지를 전달하나요?
`;

const JOB_I = `
의사|hosp heal night
간호사|hosp heal night uniform
수의사|hosp heal animal
약사|heal
선생님|school teach
교수|school teach sci
경찰관|safety law uniform out night
소방관|safety fire uniform out night
군인|safety uniform out
판사|law judge
변호사|law
요리사|food
제빵사|food bread
농부|plant out
어부|sea out
화가|art
가수|art stage sing
배우|art stage
작가|write art
기자|write news
아나운서|news stage
운전사|car
조종사|car sky uniform
우주비행사|sky sci uniform
과학자|sci
프로그래머|comp
건축가|build
목수|build tool
패션디자이너|cloth art
미용사|hair
은행원|money
운동선수|sport
사육사|animal
배달원|car out delivery
우체부|out delivery uniform
`;

function lines(raw: string): string[][] {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split("|"));
}

function build(
  key: string,
  name: string,
  emoji: string,
  qRaw: string,
  iRaw: string,
): Category {
  return {
    key,
    name,
    emoji,
    questions: lines(qRaw).map(([id, text]) => ({ id, text })),
    items: lines(iRaw).map(([n, ids]) => ({ name: n, yes: ids.trim().split(/\s+/) })),
  };
}

export const CATEGORIES: Category[] = [
  build("animal", "동물", "🐾", ANIMAL_Q, ANIMAL_I),
  build("food", "음식", "🍽️", FOOD_Q, FOOD_I),
  build("thing", "사물", "🧰", THING_Q, THING_I),
  build("job", "직업", "👷", JOB_Q, JOB_I),
];

export const TWENTY_TOTAL = CATEGORIES.reduce((n, c) => n + c.items.length, 0);
