Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\Yur's Preet\.gemini\antigravity-ide\scratch\gymledger\public\GymLedger-Exact-Logo.png"
$origBitmap = [System.Drawing.Bitmap]::FromFile($srcPath)

# Bounding box with 24px clean margin
$cropX = [Math]::Max(0, 404 - 24)
$cropY = [Math]::Max(0, 78 - 24)
$cropW = [Math]::Min($origBitmap.Width - $cropX, (1376 - 404) + 48)
$cropH = [Math]::Min($origBitmap.Height - $cropY, (804 - 78) + 48)

$rect = New-Object System.Drawing.Rectangle($cropX, $cropY, $cropW, $cropH)
$cropped = $origBitmap.Clone($rect, $origBitmap.PixelFormat)

$origBitmap.Dispose()

$destPath = "C:\Users\Yur's Preet\.gemini\antigravity-ide\scratch\gymledger\public\logo-fitted.png"
if (Test-Path $destPath) { Remove-Item $destPath -Force }
$cropped.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
$cropped.Dispose()

Write-Host "Created fitted logo: $cropW x $cropH"
