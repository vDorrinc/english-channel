# Maxed Out What If: moving to another PC

Everything Claude needs is split into two places:

| Where | What | Size |
|---|---|---|
| **GitHub** (private repo) | code (`studio/`), scripts, SEO files, plans, skills (`.claude/skills`), Claude memory + voice profile (`_claude_home/`) | small |
| **Google Drive** | `EnglishChannel_media.zip`: all audio (VO, music, SFX) and FINAL videos | ~2 GB |

Never in either: API keys. Set `ELEVENLABS_API_KEY` by hand on each PC.
Plugins and connectors (vidIQ, Google Sheets, Drive, etc.) come with your Claude account; just sign in.

## On the OLD PC (whenever you want a fresh backup)
```powershell
powershell -ExecutionPolicy Bypass -File "C:\English Channel\tools\backup.ps1"
```
Add `-Media` to also build `Downloads\EnglishChannel_media.zip`, then drag it into drive.google.com (replace the old one).

## On the NEW PC
1. Install: Git, Node.js LTS, FFmpeg, Python 3, Claude desktop app.
   ```powershell
   winget install Git.Git OpenJS.NodeJS.LTS Gyan.FFmpeg Python.Python.3.12
   ```
2. Clone to the SAME path (Claude's memory is tied to it). A GitHub sign-in window opens the first time:
   ```powershell
   git clone https://github.com/<your-username>/english-channel.git "C:\English Channel"
   ```
3. (skip)
4. Download `EnglishChannel_media.zip` from the Google Drive folder "Maxed Out what if"
   (https://drive.google.com/drive/folders/1XwF9wuHx9ErjDXEtFtHCJOlwc5nwTYbq) into `Downloads`.
5. Run:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "C:\English Channel\tools\setup_new_pc.ps1"
   ```
6. Set `ELEVENLABS_API_KEY` as a Windows *User* environment variable.
7. Open Claude → Code tab → folder `C:\English Channel`. Done.
