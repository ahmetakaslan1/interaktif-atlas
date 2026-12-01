$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $links = Get-Content -Raw -LiteralPath 'config/links.json' | ConvertFrom-Json
    $downloadPath = $links.androidDownloadPath
    if ($downloadPath -notmatch '^/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_.-]+\.apk$') {
        throw 'androidDownloadPath site kökünden başlayan bir APK yolu olmalı.'
    }

    $apk = (Resolve-Path -LiteralPath 'dist/Atlas-Android.apk').Path
    $output = 'dist/atlas-web'
    npx.cmd expo export --platform web --output-dir $output --max-workers 2
    if ($LASTEXITCODE -ne 0) { throw 'Expo web çıktısı oluşturulamadı.' }

    $target = Join-Path $output $downloadPath.TrimStart('/')
    New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
    Copy-Item -LiteralPath $apk -Destination $target
    Set-Content -LiteralPath (Join-Path $output '.htaccess') -Encoding ascii -Value @(
        'DirectoryIndex index.html',
        'FallbackResource /index.html',
        '<IfModule mod_mime.c>',
        '  AddType application/vnd.android.package-archive .apk',
        '</IfModule>'
    )

    tar.exe -a -cf dist/atlas-web.zip -C $output .
    if ($LASTEXITCODE -ne 0) { throw 'Web ZIP dosyası oluşturulamadı.' }
    Get-Item -LiteralPath 'dist/atlas-web.zip'
} finally {
    Pop-Location
}

