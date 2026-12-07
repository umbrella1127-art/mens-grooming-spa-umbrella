# S4U（ログオン不要）の検証を「1タスクだけ」で行う。本番タスクには触れない。
#   pwsh -File scripts/threads/schedule/s4u-verify.ps1            # テスト用タスクを S4U で登録→手動実行→結果表示
#   pwsh -File scripts/threads/schedule/s4u-verify.ps1 -Cleanup   # テスト用タスクを削除
# テスト用タスク名: mensumbrella-threads-s4utest（トリガー無し＝手動実行のみ。s4u-check.ps1 を走らせる）
param([switch]$Cleanup)
$name = 'mensumbrella-threads-s4utest'
if ($Cleanup) { Unregister-ScheduledTask -TaskName $name -Confirm:$false -ErrorAction SilentlyContinue; "削除: $name"; return }

$pwsh = (Get-Command pwsh).Source
$check = Join-Path $PSScriptRoot 's4u-check.ps1'
$action = New-ScheduledTaskAction -Execute $pwsh -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -File `"$check`""
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType S4U -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 10) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName $name -Action $action -Principal $principal -Settings $settings -Force `
    -Description 'S4U検証用（手動実行のみ）。検証後は s4u-verify.ps1 -Cleanup で削除' | Out-Null
$t = Get-ScheduledTask -TaskName $name
"登録: $name  LogonType=$($t.Principal.LogonType) UserId=$($t.Principal.UserId)"
Start-ScheduledTask -TaskName $name
do { Start-Sleep -Seconds 3; $i = Get-ScheduledTaskInfo -TaskName $name; $st = (Get-ScheduledTask -TaskName $name).State } while ($st -eq 'Running')
"LastTaskResult=$($i.LastTaskResult)"
Get-ChildItem (Join-Path $PSScriptRoot '..\logs') -Filter 's4u-check-*.log' | Sort-Object LastWriteTime | Select-Object -Last 1 | ForEach-Object { "--- $($_.Name)"; Get-Content $_.FullName }
