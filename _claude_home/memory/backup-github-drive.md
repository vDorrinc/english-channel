---
name: backup-github-drive
description: "Whole channel system is backed up to a private GitHub repo (text/code/memory) + Google Drive media zip, for working from another PC"
metadata:
  node_type: memory
  type: project
  originSessionId: c62aa24f-9e54-44f0-a99c-2c6e52335f78
  modified: 2026-12-04T15:42:54.801Z
---

Set up 4 Dec 2026 at the user's request ("onno PC theke kaj korte bolle tumar kono problem na hoy").
- Git repo at `C:\English Channel` (branch main). `.gitignore` excludes all wav/mp3/mp4/mkv, node_modules, chunks, logs, settings.local.json.
- `_claude_home/` in the repo holds copies of this memory folder and `~/.claude/youtube/voice.md`.
- `tools\backup.ps1` re-copies memory, commits, pushes; `-Media` builds `Downloads\EnglishChannel_media.zip` (all audio + FINAL videos) for the user to drag into Google Drive.
- GitHub: private repo https://github.com/vDorrinc/english-channel (remote origin, Git Credential Manager login).
- Drive: folder "Maxed Out what if" https://drive.google.com/drive/folders/1XwF9wuHx9ErjDXEtFtHCJOlwc5nwTYbq (user's Google account #5 in the browser, u/5). The 2 GB zip is too big for the Drive connector; the user drags it in.
- `tools\setup_new_pc.ps1` + `README_NEW_PC.md` restore everything on a new PC (clone to the same path C:\English Channel so the memory slug matches).

**Why:** the user wants to ask Claude to work from any PC and have everything available.
**How to apply:** after finishing a channel task (alongside the calendar update in [[calendar-google-sheet]]), run `tools\backup.ps1` so GitHub stays current; remind the user to refresh the Drive zip after new renders. Never commit API keys.
