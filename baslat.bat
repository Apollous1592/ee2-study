@echo off
rem Elektronik II calisma uygulamasini yerel sunucuyla acar (sadece bu bilgisayardan erisilebilir)
cd /d "%~dp0"
start "" http://127.0.0.1:8765/elektronik2.html
python -m http.server 8765 --bind 127.0.0.1
