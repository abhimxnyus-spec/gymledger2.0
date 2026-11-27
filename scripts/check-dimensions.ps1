Add-Type -AssemblyName System.Drawing

$p1 = (Resolve-Path "public/logo-emblem.png").Path
$b1 = [System.Drawing.Bitmap]::FromFile($p1)
Write-Host "logo-emblem: $($b1.Width) x $($b1.Height)"
$b1.Dispose()

$p2 = (Resolve-Path "public/logo-emblem-192.png").Path
$b2 = [System.Drawing.Bitmap]::FromFile($p2)
Write-Host "logo-emblem-192: $($b2.Width) x $($b2.Height)"
$b2.Dispose()

$p3 = (Resolve-Path "public/logo.png").Path
$b3 = [System.Drawing.Bitmap]::FromFile($p3)
Write-Host "logo: $($b3.Width) x $($b3.Height)"
$b3.Dispose()
