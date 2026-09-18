# Captura la landing en desktop y mobile. Uso: .\shot.ps1 [url] [tag]
param([string]$Url = "http://localhost:4199/", [string]$Tag = "local")
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$out = "$env:TEMP\landing-shots"
New-Item -ItemType Directory -Force -Path $out | Out-Null
$sizes = @(@{n="desk"; w=1440; h=2600}, @{n="mob"; w=390; h=2600})
foreach ($s in $sizes) {
  $file = "$out\$Tag-$($s.n).png"
  & $chrome --headless=new --disable-gpu --hide-scrollbars --window-size="$($s.w),$($s.h)" --virtual-time-budget=9000 --screenshot="$file" $Url 2>$null | Out-Null
  Write-Output $file
}
