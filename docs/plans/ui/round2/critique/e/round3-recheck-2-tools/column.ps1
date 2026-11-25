# Second re-check critic's helper: read one pixel column of a picture from top to bottom and print
# it as runs of colour, each named after the nearest of the colours given (or "blend" with its value
# when none is within the tolerance). Reads a picture in the critic's own folder; writes nothing.
# Usage: column.ps1 -In <picture.png> -X 732 -Y0 9491 -Y1 10173 -Names "paper=#F6F6F6;brass=#8A6514;grey=#8A8A8A;ink=#151515" [-Scale 1.5 -Top 6219.48]
# With -Scale and -Top, each run is also given in the frame's own pixels (device row / Scale - Top).
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][int]$X,
  [Parameter(Mandatory = $true)][int]$Y0,
  [Parameter(Mandatory = $true)][int]$Y1,
  [Parameter(Mandatory = $true)][string]$Names,
  [double]$Scale = 1,
  [double]$Top = 0,
  [int]$Tolerance = 12
)
Add-Type -AssemblyName System.Drawing
$refs = @()
foreach ($pair in $Names.Split(";")) {
  $kv = $pair.Split("=")
  $hex = $kv[1].TrimStart("#")
  $refs += , @($kv[0], [Convert]::ToInt32($hex.Substring(0, 2), 16), [Convert]::ToInt32($hex.Substring(2, 2), 16), [Convert]::ToInt32($hex.Substring(4, 2), 16))
}
$src = [System.Drawing.Bitmap]::FromFile($In)
$runs = @()
$cur = $null
for ($j = $Y0; $j -lt $Y1; $j++) {
  $c = $src.GetPixel($X, $j)
  $best = $null; $bestD = 1000
  foreach ($r in $refs) {
    $d = [Math]::Max([Math]::Max([Math]::Abs($c.R - $r[1]), [Math]::Abs($c.G - $r[2])), [Math]::Abs($c.B - $r[3]))
    if ($d -lt $bestD) { $bestD = $d; $best = $r[0] }
  }
  if ($bestD -le $Tolerance) { $name = $best } else { $name = "blend" }
  if ($null -ne $cur -and $cur.name -eq $name) { $cur.to = $j + 1 }
  else {
    $cur = @{ name = $name; from = $j; to = $j + 1; hex = ("#{0:X2}{1:X2}{2:X2}" -f $c.R, $c.G, $c.B) }
    $runs += $cur
  }
}
$src.Dispose()
$totals = @{}
foreach ($r in $runs) {
  $len = $r.to - $r.from
  if ($totals.ContainsKey($r.name)) { $totals[$r.name] += $len } else { $totals[$r.name] = $len }
  $a = [Math]::Round($r.from / $Scale - $Top, 1); $b = [Math]::Round($r.to / $Scale - $Top, 1)
  $extra = ""
  if ($r.name -eq "blend") { $extra = " " + $r.hex }
  Write-Output ("{0,6}..{1,-6} ({2,6}..{3,-6} in the frame) {4,4} px  {5}{6}" -f $r.from, $r.to, $a, $b, $len, $r.name, $extra)
}
Write-Output ("totals: " + (($totals.Keys | Sort-Object | ForEach-Object { $_ + " " + $totals[$_] }) -join ", "))
