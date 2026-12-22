$ErrorActionPreference = 'Stop'

$ffmpeg = Join-Path $PSScriptRoot '..\node_modules\ffmpeg-static\ffmpeg.exe'
$screenshots = Join-Path $PSScriptRoot 'screenshots'
$output = Join-Path $screenshots 'sweety-product-walkthrough.mp4'

if (-not (Test-Path -LiteralPath $ffmpeg)) {
    throw 'FFmpeg is not available. Run: npm install --no-save ffmpeg-static'
}

$slides = @(
    @{ File = '01-homepage-hero.png'; Label = '01  |  Homepage' }
    @{ File = '02-homepage-dashboard-preview.png'; Label = '02  |  Dashboard preview' }
    @{ File = '03-homepage-features-flow.png'; Label = '03  |  Features and flow' }
    @{ File = '04-auth-login.png'; Label = '04  |  Sign in' }
    @{ File = '05-auth-validation-error.png'; Label = '05  |  Validation feedback' }
    @{ File = '06-auth-registration.png'; Label = '06  |  Registration' }
    @{ File = '07-dashboard-overview.png'; Label = '07  |  Dashboard overview' }
    @{ File = '08-daily-log-and-reports.png'; Label = '08  |  Daily log' }
    @{ File = '09-reports-summary.png'; Label = '09  |  Reports' }
    @{ File = '10-insights-glucose-chart.png'; Label = '10  |  Insights chart' }
    @{ File = '11-add-reading-modal.png'; Label = '11  |  Add reading' }
    @{ File = '12-delete-reading-confirmation.png'; Label = '12  |  Delete confirmation' }
)

$slideSeconds = 12
$fadeSeconds = 0.8
$font = 'C\:/Windows/Fonts/segoeuib.ttf'
$filters = [System.Collections.Generic.List[string]]::new()

for ($index = 0; $index -lt $slides.Count; $index++) {
    $label = $slides[$index].Label.Replace("'", "\\'")
    $filters.Add("[$index`:v]scale=1728:1080:force_original_aspect_ratio=decrease,pad=1920:1080:96:0:color=#f5f7f2,drawbox=x=0:y=0:w=1920:h=76:color=#1e332b@0.96:t=fill,drawtext=fontfile='$font':text='$label':fontcolor=white:fontsize=28:x=62:y=23[v$index]")
}

for ($index = 1; $index -lt $slides.Count; $index++) {
    $offset = [Math]::Round($index * ($slideSeconds - $fadeSeconds), 2)
    $previous = if ($index -eq 1) { 'v0' } else { "x$($index - 1)" }
    $filters.Add("[$previous][v$index]xfade=transition=fade:duration=$fadeSeconds`:offset=$offset[x$index]")
}

$finalLabel = "x$($slides.Count - 1)"
$filters.Add("[$finalLabel]format=yuv420p[outv]")

$arguments = @('-y')
foreach ($slide in $slides) {
    $arguments += @('-loop', '1', '-t', "$slideSeconds", '-i', (Join-Path $screenshots $slide.File))
}
$arguments += @(
    '-filter_complex', ($filters -join ';'),
    '-map', '[outv]',
    '-r', '30',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '22',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    $output
)

& $ffmpeg @arguments
if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed with exit code $LASTEXITCODE" }
Write-Output $output
