import subprocess, json, urllib.request
key = subprocess.run(['powershell','-NoProfile','-Command',"[Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY','User')"],capture_output=True,text=True).stdout.strip()
assert key, 'no key'
r = urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': key}))
d = json.load(r); print('tier', d.get('tier'), 'used', d.get('character_count'), 'limit', d.get('character_limit'), 'reset', d.get('next_character_count_reset_unix'))
