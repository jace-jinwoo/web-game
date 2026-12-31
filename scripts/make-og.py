"""공유 카드(1200x630) 만들기: 게임별 public/og/<slug>.png + 기본 public/og.png
사용: npx tsx scripts/dump-games.ts > /tmp/games.json && python3 scripts/make-og.py /tmp/games.json
영어·일본어: npx tsx scripts/dump-games.ts en > /tmp/g.json && python3 scripts/make-og.py /tmp/g.json en  → public/og/en/<slug>.png + public/og/en.png
로고 심볼은 brand/symbol.svg 를 rsvg-convert 로 그린 PNG(brand/symbol-*.png)를 써요."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

BOLD = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
MED = "/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
LANG = sys.argv[2] if len(sys.argv) > 2 else "ko"
KR = 0 if LANG == "ja" else 1  # 같은 한자도 일본어 글자 모양으로
TXT = {
    "ko": ("미니게임 놀이터", "설치·로그인 없이 무료로 바로 플레이", "설치 없는 무료게임 {n}종", "추억의 게임 · 오락실 · 장기 · 지뢰찾기 · 퀴즈", "PC·모바일에서 바로 플레이"),
    "en": ("Minigame Playground", "Free to play in your browser. No download.", "{n} free browser games", "Retro · Arcade · Chess · Minesweeper · Quizzes", "Play on PC and phone"),
    "ja": ("ミニゲーム広場", "インストール・登録不要、無料ですぐ遊べます", "インストール不要の無料ゲーム{n}種", "レトロ・アーケード・チェス・クイズ", "PC・スマホですぐ遊べます"),
}[LANG]
OUT = "public/og" if LANG == "ko" else f"public/og/{LANG}"
os.makedirs(OUT, exist_ok=True)
BG = (15, 18, 38)
SYM = Image.open("brand/symbol-160.png").convert("RGBA")
SYM_BIG = Image.open("brand/symbol-420.png").convert("RGBA")

def font(path, size): return ImageFont.truetype(path, size, index=KR)

def emoji_img(ch, size):
    """컬러 이모지는 109px 로만 그려져서, 그린 뒤 원하는 크기로 줄여요"""
    f = ImageFont.truetype(EMOJI, 109)
    im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((80, 80), ch, font=f, embedded_color=True, anchor="mm")
    bbox = im.getbbox()
    if bbox: im = im.crop(bbox)
    im.thumbnail((size, size), Image.LANCZOS)
    return im

def wrap(draw, text, f, width):
    if LANG == "en":
        lines = [""]
        for w in text.split():
            t = (lines[-1] + " " + w).strip()
            if draw.textlength(t, font=f) > width: lines.append(w)
            else: lines[-1] = t
        return lines
    lines, cur = [], ""
    for ch in text:
        if draw.textlength(cur + ch, font=f) > width and cur:
            lines.append(cur); cur = ch.lstrip()
        else: cur += ch
    if cur: lines.append(cur)
    return lines

def hexrgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def base():
    im = Image.new("RGB", (1200, 630), BG)
    d = ImageDraw.Draw(im)
    # 은은한 배경 도형 (로고의 네 블록을 크게 흐리게)
    for (x, y, r, col) in [(1080, 90, 150, (255, 107, 129)), (1150, 520, 120, (124, 156, 255))]:
        d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(c * 0.12 + b * 0.88) for c, b in zip(col, BG)))
    return im, d

def brand_row(im, d):
    im.paste(SYM.resize((56, 56), Image.LANCZOS), (80, 536), SYM.resize((56, 56), Image.LANCZOS))
    d.text((150, 543), TXT[0], font=font(BOLD, 32), fill="white")
    d.text((1120, 548), "minigame.jshowcase.com", font=font(MED, 26), fill=(154, 160, 195), anchor="ra")

games = json.load(open(sys.argv[1]))
for g in games:
    im, d = base()
    acc = hexrgb(g["color"])
    d.rounded_rectangle((80, 80, 280, 280), 44, fill=acc)
    e = emoji_img(g["emoji"], 130)
    im.paste(e, (180 - e.width // 2, 180 - e.height // 2), e)
    if g.get("group"):
        f = font(MED, 26); w = d.textlength(g["group"], font=f)
        d.rounded_rectangle((320, 92, 320 + w + 36, 138), 23, outline=acc, width=3)
        d.text((338, 97), g["group"], font=f, fill=(230, 232, 245))
    size = 84
    while d.textlength(g["title"], font=font(BOLD, size)) > 800 and size > 40: size -= 4
    tf = font(BOLD, size)
    d.text((320, 150), g["title"], font=tf, fill="white")
    y = 330
    for line in wrap(d, g["tagline"], font(MED, 36), 1040)[:2]:
        d.text((80, y), line, font=font(MED, 36), fill=(201, 205, 230)); y += 52
    d.text((80, y + 8), TXT[1], font=font(MED, 28), fill=acc)
    d.rectangle((0, 516, 1200, 518), fill=(40, 45, 92))
    brand_row(im, d)
    im.save(f"{OUT}/{g['slug']}.png", optimize=LANG != "ko")

# 기본 공유 카드
im, d = base()
im.paste(SYM_BIG.resize((300, 300), Image.LANCZOS), (80, 110), SYM_BIG.resize((300, 300), Image.LANCZOS))
d.text((430, 140), TXT[0], font=font(BOLD, 86 if LANG != "en" else 66), fill="white")
d.text((430, 255), TXT[2].format(n=len(games)), font=font(BOLD, 44 if LANG != "ja" else 40), fill=(255, 209, 102))
d.text((430, 320), TXT[3], font=font(MED, 34 if LANG != "en" else 31), fill=(201, 205, 230))
x = 430
for ch in ["🐍", "💣", "♟️", "🧩", "🃏", "🌏"]:
    e = emoji_img(ch, 64); im.paste(e, (x + 32 - e.width // 2, 422 - e.height // 2), e); x += 84
d.text((80, 548), TXT[4], font=font(MED, 30), fill=(154, 160, 195))
d.text((1120, 548), "minigame.jshowcase.com", font=font(MED, 28), fill=(154, 160, 195), anchor="ra")
im.save("public/og.png" if LANG == "ko" else f"public/og/{LANG}.png", optimize=False)
print(len(games), "장 + og.png")
