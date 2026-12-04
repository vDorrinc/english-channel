# Run on a NEW PC after cloning the repo to C:\English Channel
#   git clone https://github.com/<you>/english-channel.git "C:\English Channel"
#   powershell -ExecutionPolicy Bypass -File "C:\English Channel\tools\setup_new_pc.ps1" [-MediaZip <path to EnglishChannel_media.zip>]
param([string]$MediaZip = (Join-Path $env:USERPROFILE "Downloads\EnglishChannel_media.zip"))
$ErrorActionPreference = "Stop"
$Repo = Split-Path $PSScriptRoot -Parent
if ($Repo -ne "C:\English Channel") { Write-Warning "Repo is at $Repo. Claude's memory is tied to C:\English Channel - clone it there if you can." }

# 1. Claude memory + voice profile back into the user's .claude folder
$MemDst = Join-Path $env:USERPROFILE ".claude\projects\C--English-Channel\memory"
New-Item -ItemType Directory -Force $MemDst, (Join-Path $env:USERPROFILE ".claude\youtube") | Out-Null
Copy-Item "$Repo\_claude_home\memory\*" $MemDst -Recurse -Force
Copy-Item "$Repo\_claude_home\youtube\*" (Join-Path $env:USERPROFILE ".claude\youtube") -Recurse -Force
"Memory + voice profile restored."

# 2. Media (audio library, voice-overs, FINAL videos) from the Google Drive zip
if (Test-Path $MediaZip) {
  Expand-Archive -Path $MediaZip -DestinationPath $Repo -Force
  "Media restored from $MediaZip"
} else { Write-Warning "Media zip not found at $MediaZip. Download EnglishChannel_media.zip from Google Drive, then run again with -MediaZip <path>." }

# 3. Tools check
foreach ($t in "node", "npm", "git", "ffmpeg", "python") {
  if (Get-Command $t -ErrorAction SilentlyContinue) { "OK  $t" } else { Write-Warning "MISSING $t  -> install it (winget install OpenJS.NodeJS.LTS / Gyan.FFmpeg / Python.Python.3.12)" }
}

# 4. Studio dependencies
if (Get-Command npm -ErrorAction SilentlyContinue) { Push-Location "$Repo\studio"; npm install; Pop-Location }

# 5. Secrets are never in git. Set the ElevenLabs key yourself (once):
if (-not [Environment]::GetEnvironmentVariable("ELEVENLABS_API_KEY", "User")) {
  Write-Warning "Set ELEVENLABS_API_KEY: Windows search 'environment variables' -> User variables -> New."
}
"Done. Open Claude (Code tab) in C:\English Channel and say what you want to make."
