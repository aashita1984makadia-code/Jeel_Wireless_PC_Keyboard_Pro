@echo off
title Jeel Wireless PC Keyboard and Mouse
set /p SERVER=Render URL (https://your-app.onrender.com): 
set /p CODE=Private pairing code: 
python -m pip install -r requirements-agent.txt
python windows_agent.py --server "%SERVER%" --code "%CODE%"
pause
