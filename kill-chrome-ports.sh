#!/bin/bash
# Bash script to kill all Chrome processes and free up ports
# Run with: chmod +x kill-chrome-ports.sh && ./kill-chrome-ports.sh

echo "🔍 Searching for Chrome processes..."

# Function to kill processes by name
kill_processes() {
    local process_name="$1"
    local processes=$(pgrep -f "$process_name" 2>/dev/null)
    
    if [ -n "$processes" ]; then
        echo "Found $(echo "$processes" | wc -l) $process_name process(es)"
        echo "$processes" | while read -r pid; do
            if kill -9 "$pid" 2>/dev/null; then
                echo "✅ Killed $process_name process ID: $pid"
            else
                echo "❌ Failed to kill $process_name process ID: $pid"
            fi
        done
    else
        echo "✅ No $process_name processes found."
    fi
}

# Kill Chrome processes
kill_processes "chrome"

# Kill ChromeDriver processes
echo ""
echo "🔍 Checking for ChromeDriver processes..."
kill_processes "chromedriver"

# Check for processes using common Chrome ports
echo ""
echo "🔍 Checking for processes using common Chrome ports..."

# Common Chrome debugging ports
ports=(9222 9223 9224 9225 9226 9227 9228 9229 9230)

for port in "${ports[@]}"; do
    # Find processes using the port
    pids=$(lsof -ti:$port 2>/dev/null)
    
    if [ -n "$pids" ]; then
        echo "Found processes using port $port: $pids"
        echo "$pids" | while read -r pid; do
            if kill -9 "$pid" 2>/dev/null; then
                echo "✅ Killed process using port $port (PID: $pid)"
            else
                echo "❌ Failed to kill process using port $port (PID: $pid)"
            fi
        done
    fi
done

echo ""
echo "🎉 Chrome cleanup completed!"
echo "All Chrome processes and related port usage have been terminated."
