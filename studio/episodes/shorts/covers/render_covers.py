"""Render Shorts covers: python episodes/shorts/covers/render_covers.py [name ...]"""
import json, subprocess, sys, pathlib
here = pathlib.Path(__file__).parent
specs = json.load(open(here / "covers.json", encoding="utf-8"))
names = sys.argv[1:] or list(specs)
for n in names:
    props = here / f"_{n}.json"; props.write_text(json.dumps(specs[n]), encoding="utf-8")
    out = here / f"{n}_cover.jpg"
    subprocess.run(["npx", "remotion", "still", "src/index.ts", "ShortCover", str(out), f"--props={props}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"], check=True, shell=True)
    props.unlink(); print("wrote", out)
