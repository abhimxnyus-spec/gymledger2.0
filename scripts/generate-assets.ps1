Add-Type -AssemblyName System.Drawing

$srcPath = (Resolve-Path "public/logo-emblem.png").Path
$orig = [System.Drawing.Bitmap]::FromFile($srcPath)

function MakePadded($srcBmp, $targetSize, $emblemScale, $outPath) {
    $bmp = New-Object System.Drawing.Bitmap($targetSize, $targetSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::FromArgb(255, 8, 11, 10)) # #080b0a background

    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $maxInner = [int]($targetSize * $emblemScale)
    # maintain aspect ratio
    $scale = [Math]::Min($maxInner / $srcBmp.Width, $maxInner / $srcBmp.Height)
    $destW = [int]($srcBmp.Width * $scale)
    $destH = [int]($srcBmp.Height * $scale)
    $destX = [int](($targetSize - $destW) / 2)
    $destY = [int](($targetSize - $destH) / 2)

    $rect = New-Object System.Drawing.Rectangle($destX, $destY, $destW, $destH)
    $g.DrawImage($srcBmp, $rect)
    $g.Dispose()

    if (Test-Path $outPath) { Remove-Item $outPath -Force }
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Created $outPath ($targetSize x $targetSize)"
}

function MakeSquare($srcBmp, $targetSize, $outPath) {
    $bmp = New-Object System.Drawing.Bitmap($targetSize, $targetSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::FromArgb(255, 8, 11, 10)) # #080b0a background

    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

    $scale = [Math]::Min($targetSize / $srcBmp.Width, $targetSize / $srcBmp.Height)
    $destW = [int]($srcBmp.Width * $scale)
    $destH = [int]($srcBmp.Height * $scale)
    $destX = [int](($targetSize - $destW) / 2)
    $destY = [int](($targetSize - $destH) / 2)

    $rect = New-Object System.Drawing.Rectangle($destX, $destY, $destW, $destH)
    $g.DrawImage($srcBmp, $rect)
    $g.Dispose()

    if (Test-Path $outPath) { Remove-Item $outPath -Force }
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Created $outPath ($targetSize x $targetSize)"
}

# 1. 192x192 any and maskable
MakeSquare $orig 192 (Resolve-Path "public").Path + "/icon-192.png"
MakePadded $orig 192 0.65 (Resolve-Path "public").Path + "/icon-192-maskable.png"

# 2. 512x512 any and maskable
MakeSquare $orig 512 (Resolve-Path "public").Path + "/icon-512.png"
MakePadded $orig 512 0.65 (Resolve-Path "public").Path + "/icon-512-maskable.png"

# 3. 1200x630 og-image.png with logo centered on #080b0a dark background
$ogW = 1200
$ogH = 630
$ogBmp = New-Object System.Drawing.Bitmap($ogW, $ogH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$ogG = [System.Drawing.Graphics]::FromImage($ogBmp)
$ogG.Clear([System.Drawing.Color]::FromArgb(255, 8, 11, 10)) # #080b0a
$ogG.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$ogG.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

$logoPath = (Resolve-Path "public/logo.png").Path
$logoBmp = [System.Drawing.Bitmap]::FromFile($logoPath)
$logoMaxW = 760
$logoMaxH = 460
$lScale = [Math]::Min($logoMaxW / $logoBmp.Width, $logoMaxH / $logoBmp.Height)
$lW = [int]($logoBmp.Width * $lScale)
$lH = [int]($logoBmp.Height * $lScale)
$lX = [int](($ogW - $lW) / 2)
$lY = [int](($ogH - $lH) / 2)

$ogRect = New-Object System.Drawing.Rectangle($lX, $lY, $lW, $lH)
$ogG.DrawImage($logoBmp, $ogRect)
$logoBmp.Dispose()
$ogG.Dispose()

$ogOut = (Resolve-Path "public").Path + "/og-image.png"
if (Test-Path $ogOut) { Remove-Item $ogOut -Force }
$ogBmp.Save($ogOut, [System.Drawing.Imaging.ImageFormat]::Png)
$ogBmp.Dispose()
Write-Host "Created $ogOut ($ogW x $ogH)"

$orig.Dispose()
