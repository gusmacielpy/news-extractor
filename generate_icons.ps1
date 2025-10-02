# Script de PowerShell para generar iconos PNG simples
# Crea iconos con fondo de color y texto

Add-Type -AssemblyName System.Drawing

function Create-Icon {
    param (
        [int]$Size,
        [string]$OutputPath
    )
    
    # Crear bitmap
    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    
    # Configurar calidad de renderizado
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    
    # Crear fondo degradado
    $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
    $color1 = [System.Drawing.Color]::FromArgb(255, 102, 126, 234)  # #667eea
    $color2 = [System.Drawing.Color]::FromArgb(255, 118, 75, 162)   # #764ba2
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $rect, $color1, $color2, 45
    )
    $graphics.FillRectangle($brush, $rect)
    
    # Dibujar texto (N para News)
    $fontSize = [Math]::Floor($Size * 0.6)
    $font = New-Object System.Drawing.Font("Arial", $fontSize, [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    
    $text = "N"
    $textSize = $graphics.MeasureString($text, $font)
    $x = ($Size - $textSize.Width) / 2
    $y = ($Size - $textSize.Height) / 2
    
    $graphics.DrawString($text, $font, $textBrush, $x, $y)
    
    # Guardar
    $bitmap.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Limpiar
    $graphics.Dispose()
    $bitmap.Dispose()
    $brush.Dispose()
    $font.Dispose()
    $textBrush.Dispose()
    
    Write-Host "✅ Creado: $OutputPath ($Size x $Size)" -ForegroundColor Green
}

# Crear directorio de iconos si no existe
$iconsDir = Join-Path $PSScriptRoot "icons"
if (-not (Test-Path $iconsDir)) {
    New-Item -ItemType Directory -Path $iconsDir | Out-Null
}

Write-Host "`n🎨 Generando iconos PNG...`n" -ForegroundColor Cyan

# Generar los tres tamaños
Create-Icon -Size 16 -OutputPath (Join-Path $iconsDir "icon16.png")
Create-Icon -Size 48 -OutputPath (Join-Path $iconsDir "icon48.png")
Create-Icon -Size 128 -OutputPath (Join-Path $iconsDir "icon128.png")

Write-Host "`n✨ ¡Iconos creados exitosamente!`n" -ForegroundColor Green
Write-Host "Los iconos están en la carpeta: $iconsDir" -ForegroundColor Yellow
Write-Host "`nYa puedes instalar la extensión en Chrome 🚀`n" -ForegroundColor Cyan