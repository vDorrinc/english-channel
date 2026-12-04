# Backup: run on the CURRENT PC before switching machines (or any time).
#   1. Copies Claude memory + voice profile into _claude_home/ (goes to GitHub)
#   2. Commits and pushes to GitHub
#   3. Optional -Media: builds EnglishChannel_media.zip (all audio + FINAL videos)
#      in your Downloads folder, for drag-and-drop upload to Google Drive.
param([switch]$Media, [string]$Message = "Backup $(Get-Date -Format 'yyyy-MM-dd HH:mm')")
$ErrorActionPreference = "Stop"
$Repo = Split-Path $PSScriptRoot -Parent
$Home2 = Join-Path $Repo "_claude_home"
$MemSrc = Join-Path $env:USERPROFILE ".claude\projects\C--English-Channel\memory"

New-Item -ItemType Directory -Force "$Home2\memory", "$Home2\youtube" | Out-Null
Copy-Item "$MemSrc\*" "$Home2\memory" -Recurse -Force
Copy-Item (Join-Path $env:USERPROFILE ".claude\youtube\*") "$Home2\youtube" -Recurse -Force -ErrorAction SilentlyContinue

Push-Location $Repo
git add -A
git commit -m $Message 2>$null | Out-Null
git push
Pop-Location

if ($Media) {
  $zip = Join-Path $env:USERPROFILE "Downloads\EnglishChannel_media.zip"
  if (Test-Path $zip) { Remove-Item $zip -Force }
  $files = Get-ChildItem $Repo -Recurse -File | Where-Object {
    $_.FullName -notmatch '\\node_modules\\|\\\.git\\|\\\.hyperframes\\' -and
    $_.Extension -in '.wav', '.mp3', '.m4a', '.mp4', '.mkv', '.mov' }
  Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
  $z = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($Repo.Length + 1)
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $f.FullName, $rel, 'Fastest')
  }
  $z.Dispose()
  "Media zip: $zip  ($([math]::Round((Get-Item $zip).Length/1MB)) MB, $($files.Count) files)"
  "Upload it to Google Drive (drive.google.com -> drag the file in)."
}
