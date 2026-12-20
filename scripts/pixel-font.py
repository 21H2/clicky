"""Rebuild Clicky Pixel in src/styles.css with fonttools and brotli (optional).
The checked-in font is ready to use. Regular npm builds need no Python tools.
"""
from base64 import b64encode
from io import BytesIO
from pathlib import Path
import re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Original seven-row glyphs. Each integer describes a horizontal row, MSB left.
# Descenders may extend two rows below the baseline.
glyphs = {
    "A":[4,10,17,17,31,17,17], "B":[30,17,17,30,17,17,30],
    "C":[14,17,16,16,16,17,14], "D":[30,17,17,17,17,17,30],
    "E":[31,16,16,30,16,16,31], "F":[31,16,16,30,16,16,16],
    "G":[14,17,16,23,17,17,14], "H":[17,17,17,31,17,17,17],
    "I":[7,2,2,2,2,2,7], "J":[7,2,2,2,2,18,12],
    "K":[17,18,20,24,20,18,17], "L":[16,16,16,16,16,16,31],
    "M":[17,27,21,21,17,17,17], "N":[17,25,25,21,19,19,17],
    "O":[14,17,17,17,17,17,14], "P":[30,17,17,30,16,16,16],
    "Q":[14,17,17,17,21,18,13], "R":[30,17,17,30,20,18,17],
    "S":[15,16,16,14,1,1,30], "T":[31,4,4,4,4,4,4],
    "U":[17,17,17,17,17,17,14], "V":[17,17,17,17,17,10,4],
    "W":[17,17,17,21,21,27,17], "X":[17,17,10,4,10,17,17],
    "Y":[17,17,10,4,4,4,4], "Z":[31,1,2,4,8,16,31],
    "a":[0,0,28,34,34,34,29], "b":[16,16,30,17,17,17,30],
    "c":[0,0,14,17,16,17,14], "d":[1,1,15,17,17,17,14],
    "e":[0,0,14,17,31,16,15], "f":[3,4,15,4,4,4,4],
    "g":[0,0,15,17,17,17,15,1,14], "h":[16,16,30,17,17,17,17],
    "i":[1,0,1,1,1,1,1], "j":[1,0,1,1,1,1,1,1,6],
    "k":[16,16,18,20,24,20,18], "l":[4,4,4,4,4,4,3],
    "m":[0,0,54,73,73,73,73], "n":[0,0,30,17,17,17,17],
    "o":[0,0,14,17,17,17,14], "p":[0,0,30,17,17,17,30,16,16],
    "q":[0,0,15,17,17,17,15,1,1], "r":[0,0,14,17,16,16,16],
    "s":[0,0,15,16,14,1,30], "t":[16,16,62,16,16,17,14],
    "u":[0,0,17,17,17,17,15], "v":[0,0,17,17,17,10,4],
    "w":[0,0,65,73,73,73,54], "x":[0,0,17,10,4,10,17],
    "y":[0,0,17,17,17,17,15,1,14], "z":[0,0,31,2,4,8,31],
    "0":[14,17,19,21,25,17,14], "1":[2,6,2,2,2,2,7],
    "2":[14,17,1,2,4,8,31], "3":[30,1,1,14,1,1,30],
    "4":[2,6,10,18,31,2,2], "5":[31,16,16,30,1,1,30],
    "6":[14,16,16,30,17,17,14], "7":[31,1,2,4,8,8,8],
    "8":[14,17,17,14,17,17,14], "9":[14,17,17,15,1,1,14],
    " ":[0], "+":[0,4,4,31,4,4], "-":[0,0,0,15], "=":[0,0,31,0,31],
    ".":[0,0,0,0,0,0,1], ",":[0,0,0,0,0,0,1,2], "'":[1,1],
    "!":[1,1,1,1,1,0,1], "?":[14,17,1,2,4,0,4], ":":[0,0,1,0,0,1],
    "/":[1,1,2,4,8,16,16], "$":[4,15,20,14,5,30,4], "’":[1,1,2],
    "&":[12,18,20,8,21,18,13], "#":[10,10,31,10,31,10,10],
    "(":[1,2,4,4,4,2,1], ")":[4,2,1,1,1,2,4], "_":[0,0,0,0,0,0,31],
    "→":[0,4,2,31,2,4], "−":[0,0,0,31], "×":[0,17,10,4,10,17],
}

def draw(rows):
    pen = TTGlyphPen(None)
    width = max(rows).bit_length()
    for y,row in enumerate(rows):
        for match in re.finditer("1+",format(row, f"0{width}b")):
            x1,x2 = [50+n*100 for n in match.span()]
            top = (7-y)*100
            pen.moveTo((x1,top))
            pen.lineTo((x2,top))
            pen.lineTo((x2,top-100))
            pen.lineTo((x1,top-100))
            pen.closePath()
    return pen.glyph(), ((width+1)*100,50) if width else (240,0)

font = FontBuilder(1000, isTTF=True)
font.font.recalcTimestamp = False
font.font["head"].created = font.font["head"].modified = 3800000000
cmap = {ord(c):f"uni{ord(c):04X}" for c in glyphs}
shapes = {".notdef":draw([0]), **{cmap[ord(c)]:draw(g) for c,g in glyphs.items()}}
font.setupGlyphOrder(list(shapes))
font.setupCharacterMap(cmap)
font.setupGlyf({k:g for k,(g,_) in shapes.items()})
font.setupHorizontalMetrics({k:m for k,(_,m) in shapes.items()})
font.setupHorizontalHeader(ascent=850,descent=-150)
font.setupOS2(sTypoAscender=850,sTypoDescender=-150,usWinAscent=850,usWinDescent=200,fsType=0)
font.setupNameTable({"familyName":"Clicky Pixel","styleName":"Regular","psName":"ClickyPixel",
                     "fullName":"Clicky Pixel","licenseDescription":"MIT License, Clicky contributors"})
font.setupPost()
font.font.flavor="woff2"
out = BytesIO()
font.save(out)
path = Path(__file__).resolve().parents[1] / "src/styles.css"
css = path.read_text()
marker = "data:font/woff2;base64,"
assert css.count(marker) == 1
path.write_text(re.sub(marker+r"[A-Za-z0-9+/=]*", marker+b64encode(out.getvalue()).decode(), css))
