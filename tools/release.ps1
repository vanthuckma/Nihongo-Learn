# Nihongo Pro - tang phien ban, kiem tra du lieu, commit va push len GitHub.
# Duoc goi tu update.bat. Chi dung ky tu ASCII trong tep nay de PowerShell 5 doc dung.
param([ValidateSet('patch', 'minor', 'major')][string]$Bump = 'patch')
$ErrorActionPreference = 'Stop'
try { [Console]::InputEncoding = [System.Text.Encoding]::UTF8; [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
$Repo = 'https://github.com/vanthuckma/Nihongo-Learn.git'
$Pages = 'https://vanthuckma.github.io/Nihongo-Learn/'
$Utf8 = New-Object System.Text.UTF8Encoding($false)
function ReadText($p) { [System.IO.File]::ReadAllText((Join-Path $Root $p), $Utf8) }
function WriteText($p, $t) { [System.IO.File]::WriteAllText((Join-Path $Root $p), $t, $Utf8) }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host 'Chua cai Git. Tai tai https://git-scm.com/download/win roi chay lai.' -ForegroundColor Red; exit 1
}

# 1) Phien ban hien tai -> phien ban moi
$vj = ReadText 'www/version.json' | ConvertFrom-Json
$p = $vj.version.Split('.') | ForEach-Object { [int]$_ }
switch ($Bump) { 'major' { $p = @(($p[0] + 1), 0, 0) } 'minor' { $p = @($p[0], ($p[1] + 1), 0) } default { $p = @($p[0], $p[1], ($p[2] + 1)) } }
$new = ($p -join '.')
# Lan dau dua len (chua co .git): giu nguyen so phien ban hien tai (vd 1.0.0)
$first = -not (Test-Path (Join-Path $Root '.git'))
if ($first -and $Bump -eq 'patch') { $new = $vj.version }
Write-Host ''
Write-Host ("Phien ban: {0}  ->  {1}" -f $vj.version, $new) -ForegroundColor Cyan
$notes = Read-Host 'Noi dung cap nhat (cach nhau bang dau ;)'
if ([string]::IsNullOrWhiteSpace($notes)) { $notes = $(if ($new -eq $vj.version) { ($vj.notes -join ';') } else { 'Cai thien va sua loi' }) }
$list = @($notes.Split(';') | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$date = Get-Date -Format 'yyyy-MM-dd'

# 2) Ghi so phien ban vao cac tep
$obj = [ordered]@{ version = $new; date = $date; notes = $list }
WriteText 'www/version.json' (($obj | ConvertTo-Json -Depth 3) + "`n")
WriteText 'www/js/main.js' ((ReadText 'www/js/main.js') -replace "const VERSION = '[0-9.]+';", "const VERSION = '$new';")
WriteText 'www/sw.js' ((ReadText 'www/sw.js') -replace "const VERSION = 'nihongo-[0-9.]+';", "const VERSION = 'nihongo-$new';")
WriteText 'package.json' ((ReadText 'package.json') -replace '"version": "[0-9.]+"', ('"version": "' + $new + '"'))
if ($new -ne $vj.version) {
$log = if (Test-Path (Join-Path $Root 'CHANGELOG.md')) { ReadText 'CHANGELOG.md' } else { "# Lich su cap nhat`n" }
$entry = "## $new ($date)`n" + (($list | ForEach-Object { "- $_" }) -join "`n") + "`n`n"
$i = $log.IndexOf('## ')
if ($i -ge 0) { $log = $log.Insert($i, $entry) } else { $log = $log + "`n" + $entry }
WriteText 'CHANGELOG.md' $log
}

# 3) Kiem tra du lieu (neu may co Node.js)
if (Get-Command node -ErrorAction SilentlyContinue) {
  Write-Host 'Kiem tra du lieu...' -ForegroundColor Cyan
  node tests/content.cjs
  if ($LASTEXITCODE -ne 0) { Write-Host 'Du lieu co loi - da dung lai, chua dua len GitHub.' -ForegroundColor Red; exit 1 }
}

# 4) Git: lan dau thi noi voi repo tren GitHub
$ErrorActionPreference = 'Continue'
if (-not (Test-Path (Join-Path $Root '.git'))) {
  Write-Host 'Lan dau: ket noi voi GitHub...' -ForegroundColor Cyan
  git init -q
  git branch -M main
  git remote add origin $Repo
  git fetch -q origin 2>$null
  if ($LASTEXITCODE -eq 0) { git rev-parse -q --verify origin/main *> $null; if ($LASTEXITCODE -eq 0) { git reset -q --soft origin/main } }
}
if (-not (git config user.name)) { git config user.name 'vanthuckma' }
if (-not (git config user.email)) { git config user.email 'vanthuckma@users.noreply.github.com' }
git add -A
git commit -q -m ("v{0}: {1}" -f $new, ($list -join '; '))
git push -u origin main
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Push that bai. Neu GitHub hoi dang nhap, hay dang nhap tai khoan vanthuckma roi chay lai.' -ForegroundColor Red
  Write-Host 'Neu bao "rejected": chay  git pull --rebase origin main  roi chay lai update.bat.' -ForegroundColor Yellow
  exit 1
}
Write-Host ''
Write-Host ("Da dua v{0} len GitHub. Trang app: {1}" -f $new, $Pages) -ForegroundColor Green
exit 0
