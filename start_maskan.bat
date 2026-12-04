@echo off
start "Maskan AI" cmd /k "cd /d "%~dp0Maskan.AI" && .venv\Scripts\python.exe -m uvicorn src.main:app --host 127.0.0.1 --port 8000"
start "Maskan API" cmd /k "cd /d "%~dp0Maskan.API\Maskan.API" && dotnet run --launch-profile http"
start "Maskan Mobile" cmd /k "cd /d "%~dp0Maskan.Mobile" && npx expo start"
