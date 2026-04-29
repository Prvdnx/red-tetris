#!/bin/bash

# facilitates setup, server, client, and dev modes.

# function to show usage
usage() {
    echo "Usage: ./run.sh [command]"
    echo ""
    echo "Commands:"
    echo "  setup   - Install dependencies for both server and client"
    echo "  clean   - Remove all dependencies and build artifacts"
    echo "  start   - Build client and start the unified server (port 4000)"
    echo "  server  - Start the backend Node.js server (requires client build)"
    echo "  client  - Start the frontend React/Vite client (dev only)"
    echo "  dev     - Start both server and client simultaneously (dev mode)"
    echo "  test    - Run unit tests and show coverage for both server and client"
    echo "  help    - Show this help message"
}

# check if a command was provided
if [ -z "$1" ]; then
    usage
    exit 1
fi

case "$1" in
    setup)
        echo "--- Setting up Red-Tetris ---"
        
        echo "[1/2] Installing Server dependencies..."
        cd server && npm install --legacy-peer-deps
        cd ..
        
        echo "[2/2] Installing Client dependencies..."
        cd client && npm install --legacy-peer-deps
        cd ..
        
        echo "--- Setup Complete ---"
        ;;
        
    test)
        echo "--- Running Red-Tetris Tests ---"
        
        echo "[1/2] Running Server Tests..."
        (cd server && npm test)
        SERVER_STATUS=$?
        
        echo ""
        echo "[2/2] Running Client Tests..."
        (cd client && npm test)
        CLIENT_STATUS=$?
        
        echo ""
        if [ $SERVER_STATUS -eq 0 ] && [ $CLIENT_STATUS -eq 0 ]; then
            echo "✅ All tests passed with required coverage!"
        else
            echo "❌ Some tests failed or coverage threshold not met."
            exit 1
        fi
        ;;

    clean)
        echo "--- Cleaning Red-Tetris ---"
        echo "Removing server dependencies..."
        rm -rf server/node_modules server/package-lock.json
        
        echo "Removing client dependencies and builds..."
        rm -rf client/node_modules client/package-lock.json client/dist client/build

        echo "Removing test coverage files..."
        rm -rf server/coverage
        rm -rf client/coverage

        echo "--- Cleanup Complete ---"
        ;;
        
    start)
        echo "--- Building client and starting unified server (Port 4000) ---"
        echo "Clearing port 4000..."
        lsof -ti:4000 | xargs kill -9 2>/dev/null || true
        echo "Building client..."
        (cd client && npm run build)
        echo "Starting server..."
        cd server && node index.js
        ;;

    server)
        echo "--- Starting Server (Port 4000) ---"
        echo "Clearing port 4000..."
        lsof -ti:4000 | xargs kill -9 2>/dev/null || true
        echo "Note: run './run.sh start' to also build the client first."
        cd server && node index.js
        ;;
        
    client)
        echo "--- Starting Client (Vite) ---"
        cd client && npm start
        ;;
        
    dev)
        echo "--- Starting Full Stack Red-Tetris ---"
        
        echo "Cleaning lingering instances on ports 3000 & 4000..."
        lsof -ti:3000,4000 | xargs kill -9 2>/dev/null || true
        
        # function to kill child processes on exit
        cleanup() {
            echo ""
            echo "Stopping all processes..."
            kill $(jobs -p)
            exit
        }
        trap cleanup SIGINT

        echo "Starting Server in background..."
        (cd server && node index.js) &
        
        echo "Starting Client in background..."
        (cd client && npm start) &
        
        # wait for user to stop
        wait
        ;;
        
    help)
        usage
        ;;
        
    *)
        echo "Error: Unknown command '$1'"
        usage
        exit 1
        ;;
esac
