Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$screenshots = Join-Path $PSScriptRoot 'screenshots'
$output = Join-Path $screenshots 'sweety-product-walkthrough-collage.png'

$items = @(
    @{ File = '01-homepage-hero.png'; Label = 'Homepage'; Color = '#5B946D' }
    @{ File = '02-homepage-dashboard-preview.png'; Label = 'Dashboard preview'; Color = '#C49762' }
    @{ File = '03-homepage-features-flow.png'; Label = 'Features & flow'; Color = '#8B83B4' }
    @{ File = '04-auth-login.png'; Label = 'Sign in'; Color = '#5B946D' }
    @{ File = '05-auth-validation-error.png'; Label = 'Validation'; Color = '#C05E50' }
    @{ File = '06-auth-registration.png'; Label = 'Registration'; Color = '#C49762' }
    @{ File = '07-dashboard-overview.png'; Label = 'Dashboard'; Color = '#5B946D' }
    @{ File = '08-daily-log-and-reports.png'; Label = 'Daily log'; Color = '#8B83B4' }
    @{ File = '09-reports-summary.png'; Label = 'Reports'; Color = '#C49762' }
    @{ File = '10-insights-glucose-chart.png'; Label = 'Insights chart'; Color = '#5B946D' }
    @{ File = '11-add-reading-modal.png'; Label = 'Add reading'; Color = '#C49762' }
    @{ File = '12-delete-reading-confirmation.png'; Label = 'Delete confirmation'; Color = '#C05E50' }
)

$width = 2800
$height = 1810
$background = [System.Drawing.ColorTranslator]::FromHtml('#F5F7F2')
$forest = [System.Drawing.ColorTranslator]::FromHtml('#1E332B')
$muted = [System.Drawing.ColorTranslator]::FromHtml('#6E8178')
$border = [System.Drawing.ColorTranslator]::FromHtml('#DDE5DE')
$white = [System.Drawing.Color]::White

$canvas = New-Object System.Drawing.Bitmap $width, $height
$graphics = [System.Drawing.Graphics]::FromImage($canvas)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
$graphics.Clear($background)

$titleFont = New-Object System.Drawing.Font('Segoe UI', 34, [System.Drawing.FontStyle]::Bold)
$subtitleFont = New-Object System.Drawing.Font('Segoe UI', 16)
$eyebrowFont = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
$labelFont = New-Object System.Drawing.Font('Segoe UI', 15, [System.Drawing.FontStyle]::Bold)
$numberFont = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
$footerFont = New-Object System.Drawing.Font('Segoe UI', 13)
$titleBrush = New-Object System.Drawing.SolidBrush $forest
$mutedBrush = New-Object System.Drawing.SolidBrush $muted
$whiteBrush = New-Object System.Drawing.SolidBrush $white
$borderPen = New-Object System.Drawing.Pen $border, 2

$graphics.DrawString('Sweety — Blood glucose tracking, made clear', $titleFont, $titleBrush, 80, 48)
$graphics.DrawString('A product walkthrough', $subtitleFont, $mutedBrush, 84, 100)

function Fill-RoundedRectangle {
    param([System.Drawing.Graphics]$G, [System.Drawing.Brush]$Brush, [System.Drawing.Rectangle]$Rect, [int]$Radius)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $Radius * 2
    $path.AddArc($Rect.X, $Rect.Y, $diameter, $diameter, 180, 90)
    $path.AddArc($Rect.Right - $diameter, $Rect.Y, $diameter, $diameter, 270, 90)
    $path.AddArc($Rect.Right - $diameter, $Rect.Bottom - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($Rect.X, $Rect.Bottom - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()
    $G.FillPath($Brush, $path)
    $path.Dispose()
}

function Draw-RoundedRectangle {
    param([System.Drawing.Graphics]$G, [System.Drawing.Pen]$Pen, [System.Drawing.Rectangle]$Rect, [int]$Radius)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $Radius * 2
    $path.AddArc($Rect.X, $Rect.Y, $diameter, $diameter, 180, 90)
    $path.AddArc($Rect.Right - $diameter, $Rect.Y, $diameter, $diameter, 270, 90)
    $path.AddArc($Rect.Right - $diameter, $Rect.Bottom - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($Rect.X, $Rect.Bottom - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()
    $G.DrawPath($Pen, $path)
    $path.Dispose()
}

$pillBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml('#E4F1E8'))
$pillRect = New-Object System.Drawing.Rectangle 2110, 60, 610, 54
Fill-RoundedRectangle $graphics $pillBrush $pillRect 27
$graphics.DrawString('PRODUCT WALKTHROUGH  ·  12 SCREENS', $eyebrowFont, (New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml('#3E7654'))), 2150, 78)

$left = 80
$top = 170
$gapX = 28
$gapY = 30
$cardWidth = 653
$cardHeight = 500
$imageXInset = 20
$imageYInset = 54
$imageWidth = 613
$imageHeight = 383

foreach ($index in 0..($items.Count - 1)) {
    $item = $items[$index]
    $column = $index % 4
    $row = [Math]::Floor($index / 4)
    $x = $left + ($column * ($cardWidth + $gapX))
    $y = $top + ($row * ($cardHeight + $gapY))
    $cardRect = [System.Drawing.Rectangle]::new($x, $y, $cardWidth, $cardHeight)
    $cardBrush = New-Object System.Drawing.SolidBrush $white
    Fill-RoundedRectangle $graphics $cardBrush $cardRect 22
    Draw-RoundedRectangle $graphics $borderPen $cardRect 22
    $cardBrush.Dispose()

    $number = '{0:00}' -f ($index + 1)
    $accentBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($item.Color))
    $graphics.DrawString($number, $numberFont, $accentBrush, $x + 22, $y + 16)
    $graphics.DrawString($item.Label, $labelFont, $titleBrush, $x + 72, $y + 15)
    $accentBrush.Dispose()

    $filePath = Join-Path $screenshots $item.File
    $source = [System.Drawing.Image]::FromFile($filePath)
    $imageRect = [System.Drawing.Rectangle]::new($x + $imageXInset, $y + $imageYInset, $imageWidth, $imageHeight)
    $graphics.DrawImage($source, $imageRect)
    $source.Dispose()
}

$footerY = 1730
$graphics.DrawLine($borderPen, 80, $footerY, 2720, $footerY)
$graphics.DrawString('✦ Sweety', $eyebrowFont, $titleBrush, 80, $footerY + 24)
$graphics.DrawString('Track gently. See clearly.', $footerFont, $mutedBrush, 1230, $footerY + 24)
$graphics.DrawString('Product evidence · December 2026', $footerFont, $mutedBrush, 2180, $footerY + 24)

$canvas.Save($output, [System.Drawing.Imaging.ImageFormat]::Png)

foreach ($resource in @($titleFont, $subtitleFont, $eyebrowFont, $labelFont, $numberFont, $footerFont, $titleBrush, $mutedBrush, $whiteBrush, $borderPen, $pillBrush, $graphics, $canvas)) {
    if ($null -ne $resource) { $resource.Dispose() }
}

Write-Output $output
