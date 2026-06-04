@echo off
setlocal

echo.
echo Python Arranger - Google Drive Data Setup
echo.
echo Enter the full path where products.json should be stored in Google Drive.
echo Example:
echo G:\My Drive\Python Arranger Data\products.json
echo.
set /p DATA_PATH=Google Drive products.json path: 

if "%DATA_PATH%"=="" (
  echo No path entered. Nothing was changed.
  pause
  exit /b 1
)

for %%I in ("%DATA_PATH%") do set "DATA_FOLDER=%%~dpI"

if not exist "%DATA_FOLDER%" (
  mkdir "%DATA_FOLDER%"
)

if not exist "%DATA_PATH%" (
  copy "%~dp0data\products.json" "%DATA_PATH%" >nul
)

> "%~dp0data-location.txt" echo %DATA_PATH%

echo.
echo Done. Python Arranger will now use:
echo %DATA_PATH%
echo.
echo Run launch-python-arranger.vbs to start the app.
pause
