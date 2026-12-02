param([ValidateRange(1024,65535)][int]$Port = 4280, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$siteUrl = "http://127.0.0.1:$Port/"

function Test-GuideReady {
    $response = $null
    try {
        $request = [System.Net.HttpWebRequest]::Create($siteUrl + 'api/bootstrap')
        $request.Proxy = $null
        $request.Timeout = 2000
        $response = $request.GetResponse()
        $reader = [System.IO.StreamReader]::new($response.GetResponseStream())
        try { $data = $reader.ReadToEnd() | ConvertFrom-Json }
        finally { $reader.Dispose() }
        return ($data.entries.slug -contains 'chsi')
    } catch { return $false }
    finally { if ($response) { $response.Dispose() } }
}

function Find-GuideNode {
    $nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
    $packages = @(Get-AppxPackage -Name '*CodexPrimaryRuntime*' -ErrorAction SilentlyContinue |
        Sort-Object Version -Descending)
    $candidates = @(
        if ($nodeCommand) { $nodeCommand.Source }
        foreach ($package in $packages) {
            Join-Path $package.InstallLocation 'dependencies\node\bin\node.exe'
        }
        if ($env:ProgramFiles) { Join-Path $env:ProgramFiles 'nodejs\node.exe' }
    )
    foreach ($candidate in $candidates) {
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            try {
                $v = (& $candidate --version).TrimStart('v')
                if ([version]$v -ge [version]'24.3.0') { return $candidate }
            } catch { continue }
        }
    }
    throw 'Node.js 24.3+ was not found. Install Node.js or repair the Codex runtime, then open this shortcut again.'
}

if (-not (Test-GuideReady)) {
    $nodePath = Find-GuideNode
    $env:PORT = [string]$Port
    $env:HOST = '127.0.0.1'
    $proc = Start-Process -FilePath $nodePath -WorkingDirectory $PSScriptRoot -ArgumentList @('--env-file-if-exists=.env','server.ts') -WindowStyle Hidden -PassThru
    $ready = $false
    for ($n=0; $n -lt 24; $n++) {
        Start-Sleep -Milliseconds 350
        if (Test-GuideReady) { $ready = $true; break }
        if ($proc.HasExited) { break }
    }
    if (-not $ready) { throw "Could not start the guide at $siteUrl. Check for a port conflict and review the project README." }
}
Write-Output "Ready: $siteUrl"
if (-not $NoBrowser) { Start-Process -FilePath $siteUrl }
