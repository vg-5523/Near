# Cuts a full-page picture of a sheet into one picture per row of three frames.
# The critic's own tool: reads a PNG in the critic's folder and writes PNGs beside it.
param(
  [Parameter(Mandatory = $true)][string]$Source,
  [Parameter(Mandatory = $true)][string]$Prefix,
  [Parameter(Mandatory = $true)][int[]]$Tops,
  [int]$Left = 14,
  [int]$Width = 1320,
  [int]$Height = 927
)
Add-Type -AssemblyName System.Drawing
$dir = Split-Path -Parent $Source
$image = [System.Drawing.Image]::FromFile($Source)
try {
  $i = 1
  foreach ($top in $Tops) {
    $y = $top - 6
    $h = [Math]::Min($Height, $image.Height - $y)
    $rect = New-Object System.Drawing.Rectangle($Left, $y, $Width, $h)
    $bitmap = New-Object System.Drawing.Bitmap($Width, $h)
    $g = [System.Drawing.Graphics]::FromImage($bitmap)
    $g.DrawImage($image, (New-Object System.Drawing.Rectangle(0, 0, $Width, $h)), $rect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $out = Join-Path $dir ("{0}-row{1}.png" -f $Prefix, $i)
    $bitmap.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
    Write-Output $out
    $i += 1
  }
} finally {
  $image.Dispose()
}
