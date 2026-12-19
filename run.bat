@echo off
setlocal
cd /d "%~dp0"
title Tourism Finder
echo ==============================================
echo   Tourism Finder - Naive String Matching
echo ==============================================
echo.

rem --- 1. Cari Python ---
set "PY="
where py >nul 2>nul && set "PY=py"
if not defined PY (
  where python >nul 2>nul && set "PY=python"
)
if not defined PY goto no_python
%PY% --version >nul 2>nul
if errorlevel 1 goto no_python

rem --- 2. Virtual environment dan paket Python ---
if not exist ".venv\Scripts\python.exe" (
  echo [1/3] Membuat virtual environment...
  %PY% -m venv .venv
  if errorlevel 1 goto fail
)
if not exist ".venv\deps_ok.txt" (
  echo [2/3] Memasang paket Python ^(pertama kali, butuh internet^)...
  ".venv\Scripts\python.exe" -m pip install -r backend\requirements.txt
  if errorlevel 1 goto fail
  echo ok> ".venv\deps_ok.txt"
)

rem --- 3. Build frontend jika belum ada ---
if not exist "frontend\dist\index.html" (
  where node >nul 2>nul
  if errorlevel 1 goto no_node
  echo [3/3] Membangun tampilan web ^(pertama kali, butuh internet^)...
  pushd frontend
  call npm.cmd ci
  if errorlevel 1 ( popd & goto fail )
  call npm.cmd run build
  if errorlevel 1 ( popd & goto fail )
  popd
)

rem --- 4. Jalankan server dan buka browser ---
echo.
echo Server berjalan di http://127.0.0.1:8000
echo Biarkan jendela ini tetap terbuka. Tekan Ctrl+C untuk berhenti.
echo.
start "" cmd /c "timeout /t 3 >nul & start http://127.0.0.1:8000"
".venv\Scripts\python.exe" -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
goto end

:no_python
echo Python belum terpasang atau belum masuk PATH.
echo Install Python 3.11 atau lebih baru dari https://www.python.org/downloads/
echo dan CENTANG "Add python.exe to PATH", lalu buka run.bat lagi.
goto fail_pause

:no_node
echo Node.js belum terpasang. Install versi 22.12 atau lebih baru dari
echo https://nodejs.org/ lalu buka run.bat lagi.
goto fail_pause

:fail
echo.
echo Terjadi error. Baca pesan di atas, lalu coba lagi.
:fail_pause
echo.
pause
exit /b 1

:end
endlocal
