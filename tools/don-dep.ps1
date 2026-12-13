# Don dep thu muc AppNihongoPro: CHUYEN (khong xoa) cac thu muc/tep khong can sang thu muc luu tru ben ngoai project.
# Co the lay lai bat cu luc nao tu thu muc luu tru.
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Arch = Join-Path (Split-Path -Parent $Root) ('AppNihongoPro_LuuTru\' + (Get-Date -Format 'yyyyMMdd-HHmm'))
$items = @(
  'Nihongo-Learn',                  # ban clone thua (lam GitHub Pages loi)
  'Nihongo-Learn-main',             # ban Build19_Security da giai nen, da dua vao app
  'Nihongo-Learn-upload',           # ban sao cu luc moi dua len GitHub
  '_backup_v5.2',                   # sao luu ban 5.2 cu
  'Nihongo_Pro_Build18_Music.zip',  # ZIP da dua vao app
  'www\app.js', 'www\manage.js', 'www\init.js', 'www\style.css'   # tep cua ban 5.x, app khong dung
) | Where-Object { Test-Path (Join-Path $Root $_) }
if ($items.Count -eq 0) { Write-Host 'Khong co gi can don dep.' -ForegroundColor Green; exit 0 }
Write-Host 'Se CHUYEN (khong xoa) cac muc sau sang:' -ForegroundColor Cyan
Write-Host ('  ' + $Arch)
$items | ForEach-Object { Write-Host ('  - ' + $_) }
$ok = Read-Host 'Dong y? (y/N)'
if ($ok -ne 'y' -and $ok -ne 'Y') { Write-Host 'Da huy. Khong thay doi gi.' -ForegroundColor Yellow; exit 1 }
foreach ($i in $items) {
  $dst = Join-Path $Arch $i
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dst) | Out-Null
  Move-Item -LiteralPath (Join-Path $Root $i) -Destination $dst
  Write-Host ('  da chuyen: ' + $i)
}
Write-Host 'Xong. Neu can lay lai, mo thu muc luu tru o tren.' -ForegroundColor Green
