@echo off
REM Batch script to kill all Chrome processes and free up ports
REM Run with: kill-chrome-ports.bat

echo 🔍 Searching for Chrome processes...

REM Get Chrome processes and kill them
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq chrome.exe" /fo csv ^| find /v "PID"') do (
    set "pid=%%i"
    set "pid=!pid:"=!"
    if not "!pid!"=="" (
        echo Found Chrome process with PID: !pid!
        taskkill /f /pid !pid! >nul 2>&1
        if !errorlevel! equ 0 (
            echo ✅ Killed Chrome process ID: !pid!
        ) else (
            echo ❌ Failed to kill Chrome process ID: !pid!
        )
    )
)

REM Also kill ChromeDriver processes
echo.
echo 🔍 Checking for ChromeDriver processes...
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq chromedriver.exe" /fo csv ^| find /v "PID"') do (
    set "pid=%%i"
    set "pid=!pid:"=!"
    if not "!pid!"=="" (
        echo Found ChromeDriver process with PID: !pid!
        taskkill /f /pid !pid! >nul 2>&1
        if !errorlevel! equ 0 (
            echo ✅ Killed ChromeDriver process ID: !pid!
        ) else (
            echo ❌ Failed to kill ChromeDriver process ID: !pid!
        )
    )
)

REM Check for processes using common Chrome ports
echo.
echo 🔍 Checking for processes using common Chrome ports...

REM Check ports 9222-9230 (common Chrome debugging ports)
for /L %%p in (9222,1,9230) do (
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%%p "') do (
        set "pid=%%a"
        if not "!pid!"=="" (
            echo Found process using port %%p with PID: !pid!
            taskkill /f /pid !pid! >nul 2>&1
            if !errorlevel! equ 0 (
                echo ✅ Killed process using port %%p (PID: !pid!)
            ) else (
                echo ❌ Failed to kill process using port %%p (PID: !pid!)
            )
        )
    )
)

echo.
echo 🎉 Chrome cleanup completed!
echo All Chrome processes and related port usage have been terminated.
pause
