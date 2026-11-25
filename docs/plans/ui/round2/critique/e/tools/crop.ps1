# Critic's helper: cut one rectangle out of a picture. Reads and writes only in the critic's own folder.
# Usage: crop.ps1 -In <picture.png> -Out <cut.png> -X 0 -Y 0 -W 1236 -H 945
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$X = 0, [int]$Y = 0, [int]$W = 0, [int]$H = 0
)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Bitmap]::FromFile($In)
if ($W -le 0 -or $X + $W -gt $src.Width) { $W = $src.Width - $X }
if ($H -le 0 -or $Y + $H -gt $src.Height) { $H = $src.Height - $Y }
$rect = New-Object System.Drawing.Rectangle $X, $Y, $W, $H
$cut = $src.Clone($rect, $src.PixelFormat)
$src.Dispose()
$dir = Split-Path -Parent $Out
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
$tmp = $Out + ".tmp.png"
$cut.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png)
$cut.Dispose()
Move-Item -Force $tmp $Out
Write-Output ($Out + "  " + $W + " x " + $H)
