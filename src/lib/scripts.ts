export function focusWindowAndSendKeysScript(windowTitle: string, sendKeys: string | string[]): string {
  const title = toPowerShellString(windowTitle);
  const keys = toPowerShellArray(Array.isArray(sendKeys) ? sendKeys : [sendKeys]);

  return `
$ErrorActionPreference = 'Stop'
$windowTitle = ${title}
$keys = ${keys}
$wshell = New-Object -ComObject WScript.Shell
$process = Get-Process | Where-Object { $_.MainWindowTitle -like "*$windowTitle*" } | Select-Object -First 1
if (-not $process) {
  throw "No window found matching '$windowTitle'."
}
[void]$wshell.AppActivate($process.Id)
Start-Sleep -Milliseconds 250
foreach ($key in $keys) {
  if (-not [string]::IsNullOrWhiteSpace($key)) {
    $wshell.SendKeys($key)
    Start-Sleep -Milliseconds 150
  }
}
`;
}

export function openPowerBIScript(pbixPath?: string, powerBiPath?: string): string {
  const pbix = toPowerShellString(pbixPath || "");
  const exe = toPowerShellString(powerBiPath || "");

  return `
$ErrorActionPreference = 'Stop'
$pbixPath = ${pbix}
$powerBiPath = ${exe}

if (-not [string]::IsNullOrWhiteSpace($pbixPath)) {
  if (-not (Test-Path -LiteralPath $pbixPath)) {
    throw "PBIX path not found: $pbixPath"
  }

  if (-not [string]::IsNullOrWhiteSpace($powerBiPath)) {
    Start-Process -FilePath $powerBiPath -ArgumentList @($pbixPath)
    exit 0
  }

  Start-Process -FilePath $pbixPath
  exit 0
}

if (-not [string]::IsNullOrWhiteSpace($powerBiPath)) {
  Start-Process -FilePath $powerBiPath
  exit 0
}

$candidate = Get-Command PBIDesktop.exe -ErrorAction SilentlyContinue | Select-Object -First 1
if ($candidate) {
  Start-Process -FilePath $candidate.Source
  exit 0
}

Start-Process "shell:AppsFolder\\Microsoft.MicrosoftPowerBIDesktop_8wekyb3d8bbwe!Microsoft.MicrosoftPowerBIDesktop"
`;
}

export function sessionSetupScript(settings: {
  pbixPath?: string;
  powerBiPath?: string;
  projectFolder?: string;
  docsUrl?: string;
  extraCommand?: string;
}): string {
  const pbix = toPowerShellString(settings.pbixPath || "");
  const exe = toPowerShellString(settings.powerBiPath || "");
  const folder = toPowerShellString(settings.projectFolder || "");
  const docs = toPowerShellString(settings.docsUrl || "");
  const extra = settings.extraCommand || "";

  return `
$ErrorActionPreference = 'Stop'
$pbixPath = ${pbix}
$powerBiPath = ${exe}
if (-not [string]::IsNullOrWhiteSpace($pbixPath)) {
  if (-not (Test-Path -LiteralPath $pbixPath)) {
    throw "PBIX path not found: $pbixPath"
  }
  if (-not [string]::IsNullOrWhiteSpace($powerBiPath)) {
    Start-Process -FilePath $powerBiPath -ArgumentList @($pbixPath)
  } else {
    Start-Process -FilePath $pbixPath
  }
} elseif (-not [string]::IsNullOrWhiteSpace($powerBiPath)) {
  Start-Process -FilePath $powerBiPath
}
$projectFolder = ${folder}
$docsUrl = ${docs}
if (-not [string]::IsNullOrWhiteSpace($projectFolder)) {
  if (-not (Test-Path -LiteralPath $projectFolder)) {
    throw "Project folder not found: $projectFolder"
  }
  Start-Process -FilePath $projectFolder
}
if (-not [string]::IsNullOrWhiteSpace($docsUrl)) {
  Start-Process -FilePath $docsUrl
}
${extra}
`;
}

export function backupPbixScript(pbixPath?: string, deliveryFolder?: string): string {
  const pbix = toPowerShellString(pbixPath || "");
  const folder = toPowerShellString(deliveryFolder || "");

  return `
$ErrorActionPreference = 'Stop'
$pbixPath = ${pbix}
$deliveryFolder = ${folder}
if ([string]::IsNullOrWhiteSpace($pbixPath)) {
  throw "PBIX path is required."
}
if (-not (Test-Path -LiteralPath $pbixPath)) {
  throw "PBIX path not found: $pbixPath"
}
if ([string]::IsNullOrWhiteSpace($deliveryFolder)) {
  $deliveryFolder = Join-Path (Split-Path -Parent $pbixPath) "delivery"
}
New-Item -ItemType Directory -Path $deliveryFolder -Force | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$name = [IO.Path]::GetFileNameWithoutExtension($pbixPath)
$target = Join-Path $deliveryFolder "$name-$stamp.pbix"
Copy-Item -LiteralPath $pbixPath -Destination $target -Force
Write-Output $target
`;
}

export function reportDeliveryScript(settings: {
  pbixPath?: string;
  deliveryFolder?: string;
  windowTitle?: string;
  extraCommand?: string;
}): string {
  const folder = toPowerShellString(settings.deliveryFolder || "");

  return `
$ErrorActionPreference = 'Stop'
${focusWindowAndSendKeysScript(settings.windowTitle || "Power BI", "^s")}
${backupPbixScript(settings.pbixPath, settings.deliveryFolder)}
$deliveryFolder = ${folder}
if (-not [string]::IsNullOrWhiteSpace($deliveryFolder)) {
  Start-Process -FilePath $deliveryFolder
}
${settings.extraCommand || ""}
`;
}

export function daxSnippetScript(windowTitle: string, snippet?: string): string {
  const value = toPowerShellString(snippet || "");

  return `
$ErrorActionPreference = 'Stop'
$snippet = ${value}
if ([string]::IsNullOrWhiteSpace($snippet)) {
  throw "DAX snippet is required."
}
Set-Clipboard -Value $snippet
${focusWindowAndSendKeysScript(windowTitle, "^v")}
`;
}

export function qaChecklistScript(settings: PowerShellQaSettings): string {
  const pbix = toPowerShellString(settings.pbixPath || "");
  const folder = toPowerShellString(settings.projectFolder || "");
  const delivery = toPowerShellString(settings.deliveryFolder || "");

  return `
$ErrorActionPreference = 'Stop'
$failures = @()
if (-not (Get-Process | Where-Object { $_.MainWindowTitle -like "*Power BI*" } | Select-Object -First 1)) {
  $failures += "Power BI window not found"
}
$pbixPath = ${pbix}
if (-not [string]::IsNullOrWhiteSpace($pbixPath) -and -not (Test-Path -LiteralPath $pbixPath)) {
  $failures += "PBIX not found"
}
$projectFolder = ${folder}
if (-not [string]::IsNullOrWhiteSpace($projectFolder) -and -not (Test-Path -LiteralPath $projectFolder)) {
  $failures += "Project folder not found"
}
$deliveryFolder = ${delivery}
if (-not [string]::IsNullOrWhiteSpace($deliveryFolder) -and -not (Test-Path -LiteralPath $deliveryFolder)) {
  $failures += "Delivery folder not found"
}
if ($failures.Count -gt 0) {
  throw ($failures -join "; ")
}
Write-Output "QA OK"
`;
}

export function teamProfileCommandScript(configPath?: string, profileName?: string, commandName?: string): string {
  const config = toPowerShellString(configPath || "");
  const profile = toPowerShellString(profileName || "");
  const command = toPowerShellString(commandName || "");

  return `
$ErrorActionPreference = 'Stop'
$configPath = ${config}
$profileName = ${profile}
$commandName = ${command}
if (-not (Test-Path -LiteralPath $configPath)) {
  throw "Profile config not found: $configPath"
}
$config = Get-Content -Raw -LiteralPath $configPath | ConvertFrom-Json
$profile = $config.profiles.$profileName
if (-not $profile) {
  throw "Profile not found: $profileName"
}
$entry = $profile.commands.$commandName
if (-not $entry) {
  throw "Command not found: $commandName"
}
if ($entry -is [string]) {
  Invoke-Expression $entry
} elseif ($entry.command) {
  Invoke-Expression $entry.command
} else {
  throw "Command entry must be a string or object with command."
}
`;
}

export function powerBIStatusScript(windowTitle = "Power BI"): string {
  const title = toPowerShellString(windowTitle);

  return `
$windowTitle = ${title}
$process = Get-Process | Where-Object { $_.MainWindowTitle -like "*$windowTitle*" } | Select-Object -First 1
if ($process) {
  Write-Output "RUNNING"
} else {
  Write-Output "CLOSED"
}
`;
}

export function guidedRitualScript(step: number, settings: PowerShellQaSettings): string {
  if (step === 0) {
    return focusWindowAndSendKeysScript(settings.windowTitle || "Power BI", "^r");
  }
  if (step === 1) {
    return focusWindowAndSendKeysScript(settings.windowTitle || "Power BI", "^s");
  }
  if (step === 2) {
    return backupPbixScript(settings.pbixPath, settings.deliveryFolder);
  }
  return qaChecklistScript(settings);
}

type PowerShellQaSettings = {
  pbixPath?: string;
  projectFolder?: string;
  deliveryFolder?: string;
  windowTitle?: string;
};

function toPowerShellString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function toPowerShellArray(values: string[]): string {
  return `@(${values.map(toPowerShellString).join(", ")})`;
}
