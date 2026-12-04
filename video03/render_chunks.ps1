$cli = "C:\Users\hp\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\rpm\7b251492\378c4f75\plugin_01VeGYkYiyifPdUJdsom4oNk\skills\hyperframes\scripts\plugin-cli.mjs"
Set-Location "C:\English Channel\video03"
$out = "C:\English Channel\video03\renders\chunks"
New-Item -ItemType Directory -Force $out | Out-Null
$cuts = @(0, 51.28, 100.2, 162.34, 225.6)
for ($i = 0; $i -lt 4; $i++) {
  $f = "$out\chunk$i.mp4"
  if (Test-Path $f) { Write-Output "skip chunk$i (exists)"; continue }
  Write-Output ("render chunk{0}: {1}-{2}" -f $i, $cuts[$i], $cuts[$i + 1])
  node $cli render -o $f -q looks --workers 2 --protocol-timeout 900000 --player-ready-timeout 120000 --start $cuts[$i] --end $cuts[$i + 1] --quiet --skill=hyperframes 2>&1 | Select-Object -Last 3
  if (-not (Test-Path $f)) { Write-Output "FAILED chunk$i"; exit 1 }
}
"file 'chunk0.mp4'`nfile 'chunk1.mp4'`nfile 'chunk2.mp4'`nfile 'chunk3.mp4'" | Out-File -Encoding ascii "$out\list.txt"
Set-Location $out
ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i list.txt -c copy "C:\English Channel\video03\renders\Video03_part1-4_preview.mp4"
Write-Output "DONE"
