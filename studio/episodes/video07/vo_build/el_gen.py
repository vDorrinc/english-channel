"""Generate V07 VO parts with ElevenLabs (Aminmax). Break tags are removed to save credits; paragraphs keep natural pauses.
usage: python el_gen.py 1 [2 3 4 5]"""
import subprocess, json, re, sys, urllib.request
ROOT = r'C:\English Channel'
VOICE = 'RSZ6qhlY4bmsg9HUQAMi'  # Aminmax
key = subprocess.run(['powershell','-NoProfile','-Command',"[Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY','User')"],capture_output=True,text=True).stdout.strip()
md = open(ROOT + r'\Video07_ElevenLabs_Voiceover.md', encoding='utf-8').read()
parts = {int(m.group(1)): m.group(2) for m in re.finditer(r'## PART (\d)[^\n]*\n```\n(.*?)```', md, re.S)}
for n in map(int, sys.argv[1:]):
    txt = re.sub(r'\s*<break[^>]*>\s*', '\n\n', parts[n]).strip()
    txt = re.sub(r'\n{3,}', '\n\n', txt)
    body = json.dumps({'text': txt, 'model_id': 'eleven_multilingual_v2',
        'voice_settings': {'stability': 0.5, 'similarity_boost': 0.79, 'style': 0.2, 'use_speaker_boost': True, 'speed': 0.9}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_192', data=body,
        headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    out = ROOT + rf'\studio\episodes\video07\audio\part{n}.mp3'
    open(out, 'wb').write(urllib.request.urlopen(req).read())
    d = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out],capture_output=True,text=True).stdout.strip()
    print(f'part{n}: {len(txt)} chars -> {d}s')
