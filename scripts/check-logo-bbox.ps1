Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("C:\Users\Yur's Preet\.gemini\antigravity-ide\scratch\gymledger\public\GymLedger-Exact-Logo.png")
$w = $img.Width
$h = $img.Height

$minX = $w
$maxX = 0
$minY = $h
$maxY = 0

for ($y = 0; $y -lt $h; $y += 2) {
    for ($x = 0; $x -lt $w; $x += 2) {
        $c = $img.GetPixel($x, $y)
        # Check if pixel is not near-black
        if ($c.R -gt 25 -or $c.G -gt 25 -or $c.B -gt 25) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}

$img.Dispose()

Write-Host "Width: $w, Height: $h"
Write-Host "Content Bounding Box: minX=$minX, maxX=$maxX, minY=$minY, maxY=$maxY"
Write-Host "Content Dimensions: $(($maxX - $minX)) x $(($maxY - $minY))"
Write-Host "Left margin: $minX, Right margin: $(($w - $maxX)), Top margin: $minY, Bottom margin: $(($h - $maxY))"
