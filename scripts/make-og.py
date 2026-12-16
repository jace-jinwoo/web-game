"""게임별 공유 카드(1200x630) 만들기. 사용: npx tsx -e '...GAMES json...' > games.json && python3 scripts/make-og.py games.json
폰트: Noto Sans CJK KR (시스템 폰트). 결과는 public/og/<slug>.png"""
import json, sys
from PIL import Image, ImageDraw, ImageFont

BOLD = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
MED = "/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc"
KR = 1  # ttc 안의 한국어 글꼴 번호
BG = (15, 18, 38)

def font(path, size):
    return ImageFont.truetype(path, size, index=KR)

def wrap(draw, text, f, width):
    lines, cur = [], ""
    for ch in text:
        if draw.textlength(cur + ch, font=f) > width and cur:
            lines.append(cur); cur = ch.lstrip()
        else:
            cur += ch
    if cur: lines.append(cur)
    return lines

for g in json.load(open(sys.argv[1])):
    im = Image.new("RGB", (1200, 630), BG)
    d = ImageDraw.Draw(im)
    accent = g["color"]
    d.rounded_rectangle((80, 80, 200, 200), 28, fill=accent)
    d.text((80, 240), g["title"], font=font(BOLD, 96), fill="white")
    y = 380
    for line in wrap(d, g["tagline"], font(MED, 38), 1040)[:2]:
        d.text((80, y), line, font=font(MED, 38), fill=(201, 205, 230)); y += 54
    d.rectangle((0, 610, 1200, 630), fill=accent)
    d.text((80, 535), "미니게임 놀이터 · 무료 온라인 게임", font=font(MED, 30), fill=(154, 160, 195))
    d.text((1120, 535), "minigame.jshowcase.com", font=font(MED, 26), fill=(154, 160, 195), anchor="ra")
    im.save(f"public/og/{g['slug']}.png")
    print(g["slug"])
