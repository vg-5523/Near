# The critic's tool: cuts rectangles out of one picture and stacks them, top to bottom, into one new PNG.
# Usage: stack.ps1 -Source <png> -Out <png> -Rects "l,t,r,b;l,t,r,b" -CssWidth 1520 -Zoom 2
param(
  [string]$Source,
  [string]$Out,
  [string]$Rects,
  [double]$CssWidth = 1520,
  [double]$Zoom = 2,
  [int]$Gap = 12
)
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($Source)
$scale = $img.Width / $CssWidth
$parts = @()
foreach ($r in $Rects.Split(";")) {
  $p = $r.Split(",") | ForEach-Object { [double]$_ }
  $x = [int][math]::Round($p[0] * $scale); $y = [int][math]::Round($p[1] * $scale)
  $w = [int][math]::Round(($p[2] - $p[0]) * $scale); $h = [int][math]::Round(($p[3] - $p[1]) * $scale)
  if ($x + $w -gt $img.Width) { $w = $img.Width - $x }
  if ($y + $h -gt $img.Height) { $h = $img.Height - $y }
  $parts += ,@($x, $y, $w, $h)
}
$tw = 0; $th = 0
foreach ($p in $parts) { $tw = [math]::Max($tw, [int]($p[2] * $Zoom)); $th += [int]($p[3] * $Zoom) + $Gap }
$bmp = New-Object System.Drawing.Bitmap $tw, $th
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255, 255, 0, 255))
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$yy = 0
foreach ($p in $parts) {
  $ow = [int]($p[2] * $Zoom); $oh = [int]($p[3] * $Zoom)
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, $yy, $ow, $oh), (New-Object System.Drawing.Rectangle $p[0], $p[1], $p[2], $p[3]), [System.Drawing.GraphicsUnit]::Pixel)
  $yy += $oh + $Gap
}
$g.Dispose()
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
"{0} {1}x{2}" -f $Out, $bmp.Width, $bmp.Height
$bmp.Dispose(); $img.Dispose()
