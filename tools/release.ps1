# Nihongo Pro - tang phien ban, kiem tra du lieu, commit va push len GitHub.
# Duoc goi tu update.bat. Chi dung ky tu ASCII trong tep nay de PowerShell 5 doc dung.
param([ValidateSet('build', 'patch', 'minor', 'major')][string]$Bump = 'build')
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

# 0) Kiem tra du lieu can Node.js; hoi truoc khi doi bat ky tep nao.
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host 'CANH BAO: may chua cai Node.js nen BO QUA kiem tra du lieu (ID, cache offline, anh, phien ban).' -ForegroundColor Yellow
  Write-Host 'Nen cai Node.js LTS tai https://nodejs.org roi chay lai update.bat de kiem tra truoc khi dua len.' -ForegroundColor Yellow
  $ans = Read-Host 'Van tiep tuc dua len GitHub? (y/N)'
  if ($ans -ne 'y' -and $ans -ne 'Y') { Write-Host 'Da dung. Chua dua len GitHub.' -ForegroundColor Red; exit 1 }
}

# 1) Phien ban hien thi (version) giu nguyen khi chay binh thuong; chi tang so ban dung (build).
#    build: moi lan cap nhat +1 -> nguoi dung duoc bao "Co ban cap nhat moi".
#    patch/minor/major: khi phat hanh chinh thuc thi tang ca so phien ban hien thi.
$vj = ReadText 'www/version.json' | ConvertFrom-Json
$build = 0; if ($vj.PSObject.Properties.Name -contains 'build') { $build = [int]$vj.build }
$p = $vj.version.Split('.') | ForEach-Object { [int]$_ }
switch ($Bump) { 'major' { $p = @(($p[0] + 1), 0, 0) } 'minor' { $p = @($p[0], ($p[1] + 1), 0) } 'patch' { $p = @($p[0], $p[1], ($p[2] + 1)) } default { } }
$new = ($p -join '.')
$newBuild = $build + 1
Write-Host ''
Write-Host ("Phien ban: {0}  (ban dung {1} -> {2})" -f $new, $build, $newBuild) -ForegroundColor Cyan
# Neu co tools/next-notes.txt (moi dong mot y), dung lam noi dung mac dinh roi xoa trang tep.
$nn = Join-Path $Root 'tools/next-notes.txt'; $pre = ''; $preList = @()
if (Test-Path $nn) { $preList = @((ReadText 'tools/next-notes.txt') -split "`r?`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ }); $pre = $preList -join ' | ' }
if ($pre) { Write-Host ('Noi dung soan san: ' + $pre) -ForegroundColor DarkGray }
$notes = Read-Host 'Noi dung cap nhat (cach nhau bang dau ;  - Enter de dung noi dung soan san)'
if ([string]::IsNullOrWhiteSpace($notes)) { $notes = $pre }
if ([string]::IsNullOrWhiteSpace($notes)) { $notes = 'Cai thien va sua loi' }
if ($pre -and (Test-Path $nn)) { WriteText 'tools/next-notes.txt' '' }
if ($pre -and $notes -eq $pre) { $list = $preList } else { $list = @($notes.Split(';') | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
$date = Get-Date -Format 'yyyy-MM-dd'

# 2) Ghi so phien ban + ban dung vao cac tep
$obj = [ordered]@{ version = $new; build = $newBuild; date = $date; notes = $list }
WriteText 'www/version.json' (($obj | ConvertTo-Json -Depth 3) + "`n")
$mj = ReadText 'www/js/main.js'
$mj = $mj -replace "const VERSION = '[0-9.]+';", "const VERSION = '$new';"
$mj = $mj -replace "const BUILD = [0-9]+;", "const BUILD = $newBuild;"
WriteText 'www/js/main.js' $mj
WriteText 'www/sw.js' ((ReadText 'www/sw.js') -replace "const VERSION = 'nihongo-[^']+';", "const VERSION = 'nihongo-b$newBuild';")
WriteText 'package.json' ((ReadText 'package.json') -replace '"version": "[0-9.]+"', ('"version": "' + $new + '"'))
$log = if (Test-Path (Join-Path $Root 'CHANGELOG.md')) { ReadText 'CHANGELOG.md' } else { "# Lich su cap nhat`n" }
$entry = "## $new - ban dung $newBuild ($date)`n" + (($list | ForEach-Object { "- $_" }) -join "`n") + "`n`n"
$i = $log.IndexOf('## ')
if ($i -ge 0) { $log = $log.Insert($i, $entry) } else { $log = $log + "`n" + $entry }
WriteText 'CHANGELOG.md' $log

# README: cap nhat so ban dung (so lieu chi tiet do tests/content.cjs tinh khi co Node.js)
$rd = ReadText 'README.md'
$rd2 = [regex]::Replace($rd, '\*\*B\S+ d\S+ \d+\*\* \([0-9.]+\)', { param($m) ($m.Value -replace '\d+\*\*', "$newBuild**") -replace '\([0-9.]+\)', "($new)" })
if ($rd2 -ne $rd) { WriteText 'README.md' $rd2 }

# 3) Kiem tra du lieu (neu may co Node.js)
if (Get-Command node -ErrorAction SilentlyContinue) {
  Write-Host 'Kiem tra du lieu...' -ForegroundColor Cyan
  # Luu ket qua kiem tra cung ban dung (tests/last-run.txt); commit SHA = tag b<build> tren GitHub.
  $os = [System.Environment]::OSVersion.VersionString
  $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  $out = & node tests/content.cjs 2>&1; $code = $LASTEXITCODE
  $ErrorActionPreference = $eap
  $out | ForEach-Object { Write-Host $_ }
  $hdr = "build $newBuild | $date $(Get-Date -Format 'HH:mm') | node $(node --version) | $os | ket qua: " + $(if ($code -eq 0) { 'DAT' } else { 'LOI' })
  WriteText 'tests/last-run.txt' ((@($hdr, '') + @($out | ForEach-Object { "$_" })) -join "`n")
  $global:LASTEXITCODE = $code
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
git commit -q -m ("v{0} build {1}: {2}" -f $new, $newBuild, ($list -join '; '))
git tag -a ("b{0}" -f $newBuild) -m ("v{0} build {1}" -f $new, $newBuild) 2>$null
git push -u origin main --follow-tags
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Push that bai. Neu GitHub hoi dang nhap, hay dang nhap tai khoan vanthuckma roi chay lai.' -ForegroundColor Red
  Write-Host 'Neu bao "rejected": chay  git pull --rebase origin main  roi chay lai update.bat.' -ForegroundColor Yellow
  exit 1
}
Write-Host ''
Write-Host ("Da dua v{0} (ban dung {1}) len GitHub. Trang app: {2}" -f $new, $newBuild, $Pages) -ForegroundColor Green
exit 0
