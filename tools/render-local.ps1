# Obal pro PowerShell: .\tools\render-local.ps1 <scénář> [crf] [--no-upload] [--cpu]
# Spustí tools/render-local.sh v Git Bash (holé `bash` ve Windows může být WSL, kde není Chrome ani NVENC).
$git = (Get-Command git -ErrorAction Stop).Source
$bash = Join-Path (Split-Path (Split-Path $git)) 'bin\bash.exe'
if (-not (Test-Path $bash)) { $bash = 'C:\Program Files\Git\bin\bash.exe' }
& $bash (Join-Path $PSScriptRoot 'render-local.sh') @args
exit $LASTEXITCODE
