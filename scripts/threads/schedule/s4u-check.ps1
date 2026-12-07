# S4U（ログオン不要）で定期実行が普通に動くかを確かめる診断。副作用なし（DB・Discord・Threadsへ書かない）
# s4u-verify.ps1 から呼ばれる。結果は scripts/threads/logs/s4u-check-<日時>.log
$ErrorActionPreference = 'Continue'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
Set-Location $root
$log = Join-Path $root ("scripts\threads\logs\s4u-check-{0}.log" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))
function W($t) { $t | Out-File $log -Encoding utf8 -Append }
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$env:PYTHONIOENCODING = 'utf-8'

W "=== s4u-check $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="
$p = [System.Diagnostics.Process]::GetCurrentProcess()
W "user          : $(whoami)"
W "session id    : $($p.SessionId)   (0 = 対話デスクトップ無し。ログオフ中と同じ条件)"
W "UserInteractive: $([Environment]::UserInteractive)"
W "cwd           : $(Get-Location)"
W "USERPROFILE   : $env:USERPROFILE"
W "HOME          : $env:HOME"
W "APPDATA       : $env:APPDATA"
foreach ($c in 'pwsh', 'python', 'claude', 'git') {
    $g = Get-Command $c -ErrorAction SilentlyContinue
    W ("{0,-14}: {1}" -f $c, $(if ($g) { $g.Source } else { '*** 見つからない（PATHに無い） ***' }))
}
W "PATH entries  : $(($env:PATH -split ';').Count)"
W ".env.local     : $(if (Test-Path .env.local) { (Get-Content .env.local | Where-Object { $_ -match '^[A-Z_]+=' }).Count.ToString() + ' 個のキー' } else { '*** 無い ***' })"
W "[python watch --dry-run]（DB接続＋Python＋ネットワーク）"
W ((& python scripts/threads/watch.py --dry-run 2>&1) -join "`n")
W "[HTTPS到達]"
foreach ($u in 'https://graph.threads.net', 'https://discord.com/api/v10/gateway', 'https://api.anthropic.com') {
    try { $r = Invoke-WebRequest $u -Method Head -TimeoutSec 15 -SkipHttpErrorCheck; W "$u -> $($r.StatusCode)" }
    catch { W "$u -> *** $($_.Exception.Message)" }
}
W "[git]"
W ((& git status --short 2>&1 | Measure-Object).Count.ToString() + ' 行（git が動く）')
W "[claude -p]（ログイン情報が S4U から読めるか）"
W ((& claude -p '数字の7とだけ答えてください' --allowedTools Read 2>&1) -join "`n")
W "claude exit=$LASTEXITCODE"
W "[書き込み]"
try { 'ok' | Out-File (Join-Path $root 'scripts\threads\logs\s4u-write-test.txt') -Encoding utf8; W 'logs への書き込み ok' } catch { W "*** 書き込み失敗 $($_.Exception.Message)" }
W "=== done ==="
