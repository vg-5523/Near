# The critic's tool: cuts rectangles out of a picture. Reads one PNG, writes new PNGs beside it. Changes nothing else.
# Usage: crop.ps1 -Source <png> -OutDir <dir> -Prefix <name> -Rects "l,t,r,b;l,t,r,b" -CssWidth 1536 [-Zoom 1]
param(
  [string]$Source,
  [string]$OutDir,
  [string]$Prefix,
  [string]$Rects,
  [double]$CssWidth = 1536,
  [double]$Zoom = 1
)
Add-Type -AssemblyName System.Drawing
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Force $OutDir | Out-Null }
$img = [System.Drawing.Image]::FromFile($Source)
$scale = $img.Width / $CssWidth
"source {0}x{1}, scale {2}" -f $img.Width, $img.Height, $scale
$i = 0
foreach ($r in $Rects.Split(";")) {
  $i++
  $p = $r.Split(",") | ForEach-Object { [double]$_ }
  $x = [int][math]::Round($p[0] * $scale); $y = [int][math]::Round($p[1] * $scale)
  $w = [int][math]::Round(($p[2] - $p[0]) * $scale); $h = [int][math]::Round(($p[3] - $p[1]) * $scale)
  if ($x + $w -gt $img.Width) { $w = $img.Width - $x }
  if ($y + $h -gt $img.Height) { $h = $img.Height - $y }
  $ow = [int][math]::Round($w * $Zoom); $oh = [int][math]::Round($h * $Zoom)
  $bmp = New-Object System.Drawing.Bitmap $ow, $oh
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $ow, $oh), (New-Object System.Drawing.Rectangle $x, $y, $w, $h), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $out = Join-Path $OutDir ("{0}-{1:d2}.png" -f $Prefix, $i)
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  "{0} {1}x{2}" -f $out, $ow, $oh
}
$img.Dispose()
