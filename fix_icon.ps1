Add-Type -AssemblyName System.Drawing
$iconPath = Join-Path (Get-Location) "assets\icon.png"
$outPath = Join-Path (Get-Location) "assets\icon_real.png"
$img = [System.Drawing.Image]::FromFile($iconPath)
$img.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$img.Dispose()
Move-Item -Path $outPath -Destination $iconPath -Force
Write-Output "icon.png converted to real PNG"
