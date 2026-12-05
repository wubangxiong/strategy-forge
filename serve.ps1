# 本地静态服务（下载后双击 启动演示.bat 即可，无需其他依赖）
param([int]$Port = 8765, [string]$Entry = '', [switch]$NoOpen)

$root = $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($Entry)) {
  $Entry = 'index.html'
  if (-not (Test-Path (Join-Path $root $Entry))) {
    $cand = Get-ChildItem $root -Filter *.html -File | Where-Object { $_.Name -match 'Pro' } | Select-Object -First 1
    if (-not $cand) { $cand = Get-ChildItem $root -Filter *.html -File | Select-Object -First 1 }
    if ($cand) { $Entry = $cand.Name }
  }
}

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:$Port/")

try {
  $listener.Start()
} catch {
  Write-Host "Port $Port is busy, opening $Entry directly..."
  if (-not $NoOpen) { Start-Process (Join-Path $root $Entry) }
  exit
}

$url = "http://127.0.0.1:$Port/" + [uri]::EscapeDataString($Entry)
Write-Host "Demo running at http://127.0.0.1:$Port/$Entry"
Write-Host "Close this window to stop the server."
if (-not $NoOpen) { Start-Process $url }

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.gif'  = 'image/gif'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.woff' = 'font/woff'
  '.woff2' = 'font/woff2'
  '.ttf'  = 'font/ttf'
  '.otf'  = 'font/otf'
  '.mp4'  = 'video/mp4'
  '.webp' = 'image/webp'
  '.md'   = 'text/markdown; charset=utf-8'
  '.txt'  = 'text/plain; charset=utf-8'
}

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
    $rel = [System.Uri]::UnescapeDataString($ctx.Request.Url.LocalPath).TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($rel)) { $rel = $Entry }
    $file = Join-Path $root $rel
    if ((Test-Path $file -PathType Leaf) -and $file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) {
      $bytes = [IO.File]::ReadAllBytes($file)
      $ext = [IO.Path]::GetExtension($file).ToLower()
      if ($mime.ContainsKey($ext)) { $ctx.Response.ContentType = $mime[$ext] }
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
    $ctx.Response.Close()
  } catch {
    try { $ctx.Response.Close() } catch {}
  }
}
