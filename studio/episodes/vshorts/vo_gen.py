"""Voice-over for the vertical Shorts (ElevenLabs, Aminmax) -> vo/sN.mp3.   usage: python vo_gen.py 1 2 3 4 [--dry]
Text comes from Shorts_Vertical_Batch1_Scripts.md through timing.py. Checks the credit balance first."""
import json, subprocess, sys, urllib.request
from timing import scripts, vo_text, HERE
VOICE = "RSZ6qhlY4bmsg9HUQAMi"
S = scripts(); todo = [int(a) for a in sys.argv[1:] if a.isdigit()]; texts = {n: vo_text(S[n]) for n in todo}
need = sum(map(len, texts.values())); print("characters needed:", need)
if "--dry" in sys.argv:
    for n, t in texts.items(): print(f"--- S{n} ({len(t)})\n{t}")
    sys.exit()
key = subprocess.run(["powershell", "-NoProfile", "-Command", "[Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY','User')"], capture_output=True, text=True).stdout.strip()
q = json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": key})))
left = q["character_limit"] - q["character_count"]; print("credits left:", left)
if left < need: sys.exit("not enough credits; nothing generated")
for n, t in texts.items():
    out = HERE / f"vo/s{n}.mp3"
    if out.exists(): print(f"s{n}: already there, skipped"); continue          # never pay twice
    body = json.dumps({"text": t, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.79, "style": 0.2, "use_speaker_boost": True, "speed": 0.9}}).encode()
    r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_192", data=body, headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    out.parent.mkdir(exist_ok=True); out.write_bytes(urllib.request.urlopen(r).read()); print(f"s{n}: saved")
