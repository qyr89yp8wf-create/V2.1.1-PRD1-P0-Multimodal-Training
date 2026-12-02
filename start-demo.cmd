@echo off
setlocal
cd /d "%~dp0"
set "DEMO_PY=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%DEMO_PY%" goto run
where python.exe >nul 2>nul
if errorlevel 1 (
  echo Python 3 was not found.
  pause
  exit /b 1
)
set "DEMO_PY=python.exe"
:run
"%DEMO_PY%" -c "from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler; import webbrowser; server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler); url = f'http://127.0.0.1:{server.server_port}/index.html'; print(f'Demo: {url}', flush=True); print('Keep this window open while using the demo.', flush=True); webbrowser.open(url); server.serve_forever()"
if errorlevel 1 pause
