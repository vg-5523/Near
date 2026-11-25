# Round-3 critic's helper: print a small rectangle of a picture as a map of darkness, one character per pixel
# (space = paper, . : + # = darker), so that touching edges can be read off exactly.
# Reads only in the critic's own folder; writes nothing.
# Usage: pixels.ps1 -In <picture.png> -X 0 -Y 0 -W 30 -H 10
param(
  [Parameter(Mandatory = $true)][string]$In,
  [int]$X = 0, [int]$Y = 0, [int]$W = 30, [int]$H = 10
)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Bitmap]::FromFile($In)
for ($j = $Y; $j -lt $Y + $H; $j++) {
  $line = ""
  for ($i = $X; $i -lt $X + $W; $i++) {
    $c = $src.GetPixel($i, $j)
    $v = ($c.R + $c.G + $c.B) / 3
    if ($v -gt 225) { $line += " " } elseif ($v -gt 180) { $line += "." } elseif ($v -gt 130) { $line += ":" } elseif ($v -gt 70) { $line += "+" } else { $line += "#" }
  }
  Write-Output ("{0,5} |{1}|" -f $j, $line)
}
$src.Dispose()
