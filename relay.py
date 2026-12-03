import os, json
from aiohttp import web, WSMsgType
from pathlib import Path
ROOT=Path(__file__).parent
CODE=os.environ.get("PAIR_CODE","")
agent=None
phones=set()
async def index(r): return web.FileResponse(ROOT/"static"/"index.html")
async def health(r): return web.json_response({"status":"ok"})
async def get_agent(r): return web.FileResponse(ROOT/"windows_agent.py", headers={"Content-Disposition":"attachment; filename=windows_agent.py"})
async def get_agent_requirements(r): return web.FileResponse(ROOT/"requirements-agent.txt", headers={"Content-Disposition":"attachment; filename=requirements-agent.txt"})
async def ws_handler(r):
 global agent
 role=r.match_info["role"]
 ws=web.WebSocketResponse(heartbeat=25,max_msg_size=16384)
 await ws.prepare(r)
 try:
  first=await ws.receive(timeout=20); auth=json.loads(first.data)
  if auth.get("type")!="auth" or auth.get("role")!=role or not CODE or auth.get("code")!=CODE:
   await ws.send_json({"type":"error","message":"Pairing code incorrect"}); await ws.close(); return ws
  if role=="agent":
   if agent and not agent.closed: await agent.close()
   agent=ws
  else: phones.add(ws)
  await ws.send_json({"type":"status","message":"Windows receiver connected" if agent and not agent.closed else "Phone connected; waiting for Windows receiver"})
  async for msg in ws:
   if msg.type==WSMsgType.TEXT:
    if role=="phone" and agent and not agent.closed: await agent.send_str(msg.data)
    elif role=="agent":
     try: d=json.loads(msg.data)
     except: continue
     if d.get("type")=="status":
      for p in list(phones):
       if not p.closed: await p.send_str(msg.data)
   elif msg.type in (WSMsgType.ERROR,WSMsgType.CLOSE): break
 except Exception: pass
 finally:
  if role=="agent":
   if agent is ws: agent=None
   for p in list(phones):
    if not p.closed: await p.send_json({"type":"status","message":"Windows receiver disconnected"})
  else: phones.discard(ws)
 return ws
app=web.Application()
app.router.add_get("/",index); app.router.add_get("/health",health)
app.router.add_get("/windows_agent.py",get_agent); app.router.add_get("/requirements-agent.txt",get_agent_requirements)
app.router.add_get("/ws/{role:phone|agent}",ws_handler)
app.router.add_static("/",ROOT/"static",show_index=False)
if __name__=="__main__":
 if not CODE: raise SystemExit("Set PAIR_CODE in Render environment")
 web.run_app(app,host="0.0.0.0",port=int(os.environ.get("PORT",10000)))
