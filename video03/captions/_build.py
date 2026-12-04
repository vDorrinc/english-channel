import json, html
G = json.load(open('groups.json', encoding='utf-8'))
DUR = 501.3
parts = []
js = []
for i, g in enumerate(G):
    st, en = g['start'], g['end']
    spans = []
    for j, w in enumerate(g['words']):
        spans.append(f'<span class="w" id="w{i}_{j}">{html.escape(w["text"])}</span>')
        js.append(f'tl.set("#w{i}_{j}", {{ color: "#E8B04A" }}, {w["start"]:.3f});')
        if j + 1 < len(g['words']):
            js.append(f'tl.set("#w{i}_{j}", {{ color: "#F6F1E7" }}, {g["words"][j+1]["start"]:.3f});')
    parts.append(f'      <div class="clip cap" id="c{i}" data-start="{st:.3f}" data-duration="{en-st:.3f}" data-track-index="1"><div class="in" id="ci{i}">{" ".join(spans)}</div></div>')
    js.append(f'tl.fromTo("#ci{i}", {{ opacity: 0, y: 14, scale: 0.94 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.12, ease: "back.out(2)" }}, {st:.3f});')

doc = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: transparent; }}
      #root {{ position: relative; width: 1920px; height: 1080px; font-family: "Nunito", sans-serif; }}
      .cap {{ position: absolute; left: 0; right: 0; bottom: 96px; text-align: center; overflow: visible; }}
      .cap .in {{ display: inline-block; font: 900 66px "Nunito", sans-serif; color: #F6F1E7; letter-spacing: 0.5px;
        -webkit-text-stroke: 12px #1F2F5E; paint-order: stroke fill; text-shadow: 0 6px 0 #1B1A1F; white-space: nowrap; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="captions" data-start="0" data-duration="{DUR}" data-width="1920" data-height="1080">
      <div id="caps" data-track-kind="captions">
{chr(10).join(parts)}
      </div>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
{chr(10).join("      " + x for x in js)}
      tl.set({{}}, {{}}, {DUR});
      window.__timelines["captions"] = tl;
    </script>
  </body>
</html>
'''
open('index.html', 'w', encoding='utf-8').write(doc)
print('ok', len(G))
