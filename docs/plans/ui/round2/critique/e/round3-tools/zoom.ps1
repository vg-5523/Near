# Round-3 critic's helper: cut rectangles out of one picture, enlarge each without smoothing
# (so every pixel stays a square), and lay them side by side in one picture.
# Reads and writes only in the critic's own folder.
# Usage: zoom.ps1 -In <picture.png> -Out <cut.png> -Rects "x,y,w,h;x,y,w,h" -Scale 4
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out,
  [Parameter(Mandatory = $true)][string]$Rects,
  [int]$Scale = 4,
  [int]$Gap = 12
)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Bitmap]::FromFile($In)
$list = @()
foreach ($r in $Rects.Split(";")) {
  $p = $r.Split(",") | ForEach-Object { [int]$_ }
  $list += , $p
}
$totalW = 0; $maxH = 0
foreach ($p in $list) { $totalW += $p[2] * $Scale + $Gap; if ($p[3] * $Scale -gt $maxH) { $maxH = $p[3] * $Scale } }
$totalW -= $Gap
$dst = New-Object System.Drawing.Bitmap $totalW, $maxH
$g = [System.Drawing.Graphics]::FromImage($dst)
$g.Clear([System.Drawing.Color]::FromArgb(255, 200, 200, 200))
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$x = 0
foreach ($p in $list) {
  $srcRect = New-Object System.Drawing.Rectangle $p[0], $p[1], $p[2], $p[3]
  $dstRect = New-Object System.Drawing.Rectangle $x, 0, ($p[2] * $Scale), ($p[3] * $Scale)
  $g.DrawImage($src, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $x += $p[2] * $Scale + $Gap
}
$g.Dispose()
$src.Dispose()
$dir = Split-Path -Parent $Out
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
$dst.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$dst.Dispose()
Write-Output ($Out + "  " + $totalW + " x " + $maxH)
