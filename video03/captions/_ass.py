import json
G = json.load(open('groups.json', encoding='utf-8'))
LIFT = [(70.3, 73.3), (108.3, 111.5), (121.4, 126.8), (167.8, 173.6), (184.3, 189.6)]

def t(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02}:{s:05.2f}'

WHITE, AMBER = r'\c&HE7F1F6&', r'\c&H4AB0E8&'
head = '''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Segoe UI Black,70,&H00E7F1F6,&H00E7F1F6,&H005E2F1F,&H001F1A1B,0,0,0,0,100,100,1,0,1,7,4,2,60,60,96,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
ev = []
for g in G:
    st, en = g['start'], g['end']
    lift = any(a < en and b > st for a, b in LIFT)
    mv = 250 if lift else 96
    ws = g['words']
    for j, w in enumerate(ws):
        a = st if j == 0 else w['start']
        b = ws[j + 1]['start'] if j + 1 < len(ws) else en
        if b - a < 0.01: continue
        txt = ' '.join((('{' + AMBER + '}') if k == j else ('{' + WHITE + '}')) + x['text'].replace('{', '(').replace('}', ')') for k, x in enumerate(ws))
        pop = r'{\fscx92\fscy92\t(0,120,\fscx100\fscy100)}' if j == 0 else ''
        ev.append(f'Dialogue: 0,{t(a)},{t(b)},Cap,,0,0,{mv},,{pop}{txt}')
open('captions.ass', 'w', encoding='utf-8').write(head + '\n'.join(ev) + '\n')
print(len(ev))
