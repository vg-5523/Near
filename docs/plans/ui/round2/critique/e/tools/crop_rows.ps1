# Critic's helper: cut a full-page picture of the sheet into one picture per row of three frames.
# Reads and writes only in the critic's own pictures folder.
# Usage: crop_rows.ps1 -Sheet <sheet-light.png> -Prefix <rows\light> -Tops 89,1091,...
# -Tops are the page offsets of the rows of cells, read from the page by script.
param(
  [Parameter(Mandatory = $true)][string]$Sheet,
  [Parameter(Mandatory = $true)][string]$Prefix,
  [Parameter(Mandatory = $true)][int[]]$Tops
)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Bitmap]::FromFile($Sheet)
Write-Output ("sheet " + $src.Width + " x " + $src.Height)
$dir = Split-Path -Parent $Prefix
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
$i = 0
foreach ($top in $Tops) {
  $i += 1
  $y = $top - 6
  $h = 915 + 12
  if ($y + $h -gt $src.Height) { $h = $src.Height - $y }
  $rect = New-Object System.Drawing.Rectangle 16, $y, 1316, $h
  $out = $src.Clone($rect, $src.PixelFormat)
  $path = "{0}-row{1:d2}.png" -f $Prefix, $i
  $out.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $out.Dispose()
  Write-Output $path
}
$src.Dispose()
