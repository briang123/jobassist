# PowerShell script to kill all Chrome processes and free up ports
# Run with: powershell -ExecutionPolicy Bypass -File kill-chrome-ports.ps1

Write-Host "Searching for Chrome processes..." -ForegroundColor Yellow

# Get all Chrome processes
$chromeProcesses = Get-Process -Name "chrome" -ErrorAction SilentlyContinue

if ($chromeProcesses) {
    Write-Host "Found $($chromeProcesses.Count) Chrome process(es)" -ForegroundColor Red
    
    # Display processes before killing
    Write-Host "`nChrome processes found:" -ForegroundColor Cyan
    $chromeProcesses | Format-Table Id, ProcessName, CPU, WorkingSet -AutoSize
    
    # Kill all Chrome processes
    Write-Host "`nKilling Chrome processes..." -ForegroundColor Yellow
    $chromeProcesses | ForEach-Object {
        try {
            Stop-Process -Id $_.Id -Force
            Write-Host "Killed Chrome process ID: $($_.Id)" -ForegroundColor Green
        }
        catch {
            Write-Host "Failed to kill Chrome process ID: $($_.Id) - $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    # Wait a moment for processes to fully terminate
    Start-Sleep -Seconds 2
    
    # Check if any Chrome processes are still running
    $remainingProcesses = Get-Process -Name "chrome" -ErrorAction SilentlyContinue
    if ($remainingProcesses) {
        Write-Host "Some Chrome processes may still be running. Trying again..." -ForegroundColor Yellow
        $remainingProcesses | ForEach-Object {
            try {
                Stop-Process -Id $_.Id -Force
                Write-Host "Killed remaining Chrome process ID: $($_.Id)" -ForegroundColor Green
            }
            catch {
                Write-Host "Failed to kill remaining Chrome process ID: $($_.Id)" -ForegroundColor Red
            }
        }
    }
    
    Write-Host "`nChrome processes terminated successfully!" -ForegroundColor Green
} else {
    Write-Host "No Chrome processes found running." -ForegroundColor Green
}

# Also kill any ChromeDriver processes that might be running
Write-Host "`nChecking for ChromeDriver processes..." -ForegroundColor Yellow
$chromeDriverProcesses = Get-Process -Name "chromedriver" -ErrorAction SilentlyContinue

if ($chromeDriverProcesses) {
    Write-Host "Found $($chromeDriverProcesses.Count) ChromeDriver process(es)" -ForegroundColor Red
    $chromeDriverProcesses | ForEach-Object {
        try {
            Stop-Process -Id $_.Id -Force
            Write-Host "Killed ChromeDriver process ID: $($_.Id)" -ForegroundColor Green
        }
        catch {
            Write-Host "Failed to kill ChromeDriver process ID: $($_.Id)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "No ChromeDriver processes found." -ForegroundColor Green
}

# Check for any processes using common Chrome ports
Write-Host "`nChecking for processes using common Chrome ports..." -ForegroundColor Yellow

$commonPorts = @(9222, 9223, 9224, 9225, 9226, 9227, 9228, 9229, 9230) # Chrome debugging ports
$portProcesses = @()

foreach ($port in $commonPorts) {
    try {
        $netstat = netstat -ano | Select-String ":$port "
        if ($netstat) {
            $pids = $netstat | ForEach-Object { ($_ -split '\s+')[-1] } | Where-Object { $_ -match '^\d+$' }
            foreach ($pid in $pids) {
                $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
                if ($process) {
                    $portProcesses += [PSCustomObject]@{
                        Port = $port
                        PID = $pid
                        ProcessName = $process.ProcessName
                        CommandLine = (Get-WmiObject Win32_Process -Filter "ProcessId = $pid").CommandLine
                    }
                }
            }
        }
    }
    catch {
        # Ignore errors for individual port checks
    }
}

if ($portProcesses) {
    Write-Host "`nProcesses using Chrome ports:" -ForegroundColor Cyan
    $portProcesses | Format-Table Port, PID, ProcessName, CommandLine -AutoSize
    
    Write-Host "`nKilling processes using Chrome ports..." -ForegroundColor Yellow
    $portProcesses | ForEach-Object {
        try {
            Stop-Process -Id $_.PID -Force
            Write-Host "Killed process $($_.ProcessName) (PID: $($_.PID)) using port $($_.Port)" -ForegroundColor Green
        }
        catch {
            Write-Host "Failed to kill process $($_.ProcessName) (PID: $($_.PID)) using port $($_.Port)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "No processes found using common Chrome ports." -ForegroundColor Green
}

Write-Host "`nScript completed!" -ForegroundColor Green
Write-Host "All Chrome processes and related port usage have been terminated." -ForegroundColor White