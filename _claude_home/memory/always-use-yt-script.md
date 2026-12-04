---
name: always-use-yt-script
description: Every future video script for Maxed Out What If must be written with the /yt-script skill (hookscore + voice.md)
metadata:
  node_type: memory
  type: feedback
  originSessionId: c62aa24f-9e54-44f0-a99c-2c6e52335f78
  modified: 2026-12-03T11:35:38.724Z
---

Write every future script (long video, and Short hooks) through the project's yt-script skill (`.claude/skills/yt-script`):
- read voice.md first
- write 5 hooks and score them with hookscore.py
- show the top 2 with their panels
- write the script beat by beat with [ON SCREEN] on every beat
- give the runtime at 150 wpm and name the formula
- end with "ship it, or change it?"

Then write a matching ElevenLabs VO file in the Video02 format.

**Why:** On 3 Dec 2026 the user said "ei skill use kore amar shob future script likhbe".

**How to apply:** Any script request for this channel uses yt-script by default. Output files are named `VideoNN_Script_<Topic>.md` and `VideoNN_ElevenLabs_Voiceover.md`. See [[what-if-channel]], [[yt-agent-skills]], [[channel-growth-management]].
