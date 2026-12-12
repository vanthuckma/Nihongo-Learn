@echo off
rem Tai anh minh hoa hoi thoai (Gamma) ve img\dlg-gen
cd /d "%~dp0"
if not exist img\dlg-gen mkdir img\dlg-gen
for /f "usebackq tokens=1,2" %%a in ("tools\dialog-images.txt") do (
  echo Dang tai %%a ...
  curl.exe -sSL -o "img\dlg-gen\%%a.jpg" "%%b"
)
echo.
echo Xong! Da tai anh vao img\dlg-gen
dir img\dlg-gen
pause
