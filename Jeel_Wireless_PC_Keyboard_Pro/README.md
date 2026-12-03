# Jeel Wireless PC Keyboard & Mouse

Responsive browser keyboard and touchpad with a Windows receiver and authenticated WebSocket relay.

## Deploy to Render
1. Upload this project to a GitHub repository.
2. In Render choose **New → Blueprint**, connect the repository and deploy `render.yaml`.
3. In Render Environment set `PAIR_CODE` to a private, long code. Never commit it to GitHub.
4. Copy your service URL, such as `https://your-app.onrender.com`.

Manual Render setup: Python runtime; build `pip install -r requirements.txt`; start `python relay.py`; set `PAIR_CODE`.

## Windows Cloud PC
On the Windows Cloud PC, open Chrome and download these two files from your deployed Render URL:\n- `https://YOUR-APP.onrender.com/windows_agent.py`\n- `https://YOUR-APP.onrender.com/requirements-agent.txt`\nSave both in the same Windows folder. Install Python 3.10+ then open Command Prompt in that folder and run:
```
python -m pip install -r requirements-agent.txt
python windows_agent.py --server https://your-app.onrender.com --code YOUR_PRIVATE_PAIR_CODE
```
Keep the window running. The agent reconnects after network interruptions.

## Phone
Open the Render URL on the Samsung phone, enter the same pairing code, wait for **Windows receiver connected**, then choose Keyboard or Mouse.

## Features
Keyboard: QWERTY, number row, F1-F12, Esc, Tab, Caps Lock, Shift, Ctrl, Alt, Windows, Enter, Backspace, navigation, arrows and numeric keypad.
Mouse: touchpad movement, left/right/middle click, scrolling and drag (hold Left click, move, release Left).

## Security and limitations
- This is an internet/Wi-Fi solution, not Bluetooth HID. Android 8.1 does not expose the public Bluetooth HID Device API.
- Anyone with your Render URL and pairing code can control the connected Windows PC. Keep the code private and rotate it if exposed.
- The app does not save or log typed text.
- Render free services may sleep when idle. The Windows PC and agent must remain online.
- This controls the Windows machine where the agent runs, not the Codespaces Linux workspace.
