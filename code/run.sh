#!/bin/bash

echo "========================================="
echo "Multi-Domain Support Triage Agent"
echo "========================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is required but not installed."
    exit 1
fi

# Start Python backend
echo "Starting Python backend server..."
python3 backend.py &
BACKEND_PID=$!

# Wait for backend to start
sleep 2

# Open browser
echo "Opening web interface..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    open index.html
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open index.html
elif [[ "$OSTYPE" == "msys" ]]; then
    start index.html
fi

echo ""
echo "Agent is running!"
echo "Press Ctrl+C to stop"

# Wait for user to interrupt
wait $BACKEND_PID