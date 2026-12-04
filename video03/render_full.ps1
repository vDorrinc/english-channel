$cli = "C:\Users\hp\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\rpm\7b251492\378c4f75\plugin_01VeGYkYiyifPdUJdsom4oNk\skills\hyperframes\scripts\plugin-cli.mjs"
Set-Location "C:\English Channel\video03"
$out = "C:\English Channel\video03\renders\chunks"
$log = "C:\English Channel\video03\renders\render_full.log"
New-Item -ItemType Directory -Force $out | Out-Null
$cuts = @(0, 51.28, 100.2, 162.34, 225.6, 285.44, 338.92, 391.72, 443.26, 501.3)
"start $(Get-Date)" | Out-File -Append $log
for ($i = 0; $i -lt 9; $i++) {
  $f = "$out\chunk$i.mp4"
  if (Test-Path $f) { "skip chunk$i (exists)" | Out-File -Append $log; continue }
  "render chunk${i}: $($cuts[$i])-$($cuts[$i+1])  $(Get-Date)" | Out-File -Append $log
  for ($try = 1; $try -le 2 -and -not (Test-Path $f); $try++) {
    node $cli render -o $f -q looks --workers 2 --protocol-timeout 900000 --player-ready-timeout 120000 --start $cuts[$i] --end $cuts[$i + 1] --quiet --skill=hyperframes 2>&1 | Select-Object -Last 3 | Out-File -Append $log
  }
  if (-not (Test-Path $f)) { "FAILED chunk$i $(Get-Date)" | Out-File -Append $log; exit 1 }
  "done chunk$i $(Get-Date)" | Out-File -Append $log
}
$list = (0..8 | ForEach-Object { "file 'chunk$_.mp4'" }) -join "`n"
$list | Out-File -Encoding ascii "$out\list_full.txt"
Set-Location $out
ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i list_full.txt -map 0:v -c copy "_video_only.mp4"
ffmpeg -y -hide_banner -loglevel error -i "_video_only.mp4" -i "C:\English Channel\video03\assets\vo_full.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "C:\English Channel\video03\renders\Video03_What_If_You_Woke_Up_20000_Years_Ago.mp4"
"ALL DONE $(Get-Date)" | Out-File -Append $log
