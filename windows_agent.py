import argparse,asyncio,json,websockets
from pynput.keyboard import Controller as KC,Key
from pynput.mouse import Controller as MC,Button
kb,ms=KC(),MC()
special={"enter":Key.enter,"tab":Key.tab,"escape":Key.esc,"esc":Key.esc,"backspace":Key.backspace,"delete":Key.delete,"insert":Key.insert,"home":Key.home,"end":Key.end,"pageup":Key.page_up,"pagedown":Key.page_down,"arrowup":Key.up,"arrowdown":Key.down,"arrowleft":Key.left,"arrowright":Key.right,"shift":Key.shift,"control":Key.ctrl,"ctrl":Key.ctrl,"alt":Key.alt,"meta":Key.cmd,"capslock":Key.caps_lock,"space":Key.space,"printscreen":Key.print_screen,"numlock":Key.num_lock,"contextmenu":Key.menu}
for n in range(1,13): special["f"+str(n)]=getattr(Key,"f"+str(n))
def action(d):
 e=d.get("event")
 if e in ("key_down","key_up"):
  k=str(d.get("key","")); obj=special.get(k.lower(),k.lower() if len(k)==1 and k.isalpha() else k)
  (kb.press if e=="key_down" else kb.release)(obj)
 elif e=="mouse_move": ms.move(max(-250,min(250,int(d.get("dx",0)))),max(-250,min(250,int(d.get("dy",0)))))
 elif e=="mouse_click":
  b={"left":Button.left,"right":Button.right,"middle":Button.middle}.get(d.get("button"),Button.left)
  (ms.press if d.get("down",True) else ms.release)(b)
 elif e=="mouse_scroll": ms.scroll(0,max(-8,min(8,int(d.get("amount",0)))))
async def main(url,code):
 delay=2
 while True:
  try:
   async with websockets.connect(url.rstrip("/")+"/ws/agent",ping_interval=20) as ws:
    await ws.send(json.dumps({"type":"auth","role":"agent","code":code}))
    await ws.send(json.dumps({"type":"status","message":"Windows receiver connected"}))
    print("Connected. Leave this window open.")
    delay=2
    async for raw in ws:
     try:
      d=json.loads(raw)
      if d.get("type")=="input": action(d)
     except Exception as ex: print("Input error:",ex)
  except KeyboardInterrupt: break
  except Exception as ex:
   print("Reconnecting:",ex); await asyncio.sleep(delay); delay=min(delay*2,30)
if __name__=="__main__":
 p=argparse.ArgumentParser(); p.add_argument("--server",required=True); p.add_argument("--code",required=True); a=p.parse_args()
 asyncio.run(main(a.server,a.code))
