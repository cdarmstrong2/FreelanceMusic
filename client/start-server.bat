@echo off
echo Starting web server...
echo.
echo Open your browser and go to: http://localhost:8080
echo.
echo Press Ctrl+C to stop the server
echo.

REM Try to use Python if available
python -m http.server 8080 2>nul
if %errorlevel% neq 0 (
    echo Python not found, trying alternative...
    REM Try Node.js if available
    npx http-server -p 8080 2>nul
    if %errorlevel% neq 0 (
        echo Neither Python nor Node.js found.
        echo Please install Python or Node.js to run the web server.
        echo.
        echo Alternative: You can also use any web server software like:
        echo - XAMPP
        echo - WAMP
        echo - IIS Express
        echo.
        pause
    )
)
