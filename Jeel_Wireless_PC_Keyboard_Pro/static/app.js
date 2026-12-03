const $=id=>document.getElementById(id);let ws=null,held=new Set(),last=null,drag=false;
function status(t){$('status').textContent='● '+t}
function send(d){if(ws?.readyState===1)ws.send(JSON.stringify({type:'input',...d}))}
function kd(k,b){if(held.has(k))return;held.add(k);b?.classList.add('down');send({event:'key_down',key:k})}
function ku(k,b){if(!held.has(k))return;held.delete(k);b?.classList.remove('down');send({event:'key_up',key:k})}
function release(){[...held].forEach(k=>send({event:'key_up',key:k}));held.clear();document.querySelectorAll('.key.down').forEach(b=>b.classList.remove('down'))}
function add(row,label,key=label,cls=''){let b=document.createElement('button');b.type='button';b.className='key '+cls;b.textContent=label;b.addEventListener('pointerdown',e=>{e.preventDefault();kd(key,b)});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();ku(key,b)}));$(row).append(b)}
function build(){['Esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','PrtSc'].forEach(k=>add('fn',k,k==='Esc'?'Escape':k==='PrtSc'?'PrintScreen':k));
['`','1','2','3','4','5','6','7','8','9','0','-','='].forEach(k=>add('nums',k));add('nums','Backspace','Backspace','wide');
['Tab','q','w','e','r','t','y','u','i','o','p','[',']','\\'].forEach(k=>add('qrow',k,k));
['Caps','a','s','d','f','g','h','j','k','l',';','\''].forEach(k=>add('arow',k,k==='Caps'?'CapsLock':k));add('arow','Enter','Enter','wide');
['Shift','z','x','c','v','b','n','m',',','.','/'].forEach(k=>add('zrow',k,k==='Shift'?'Shift':k));add('zrow','Shift','Shift','wide');
[['Ctrl','Control','wide'],['Win','Meta',''],['Alt','Alt',''],['Space','Space','space'],['Alt','Alt',''],['Menu','ContextMenu',''],['Ctrl','Control','wide']].forEach(x=>add('bottom',...x));
[['Ins','Insert'],['Home','Home'],['PgUp','PageUp'],['Del','Delete'],['End','End'],['PgDn','PageDown']].forEach(x=>add('nav',...x));
[['↑','ArrowUp'],['←','ArrowLeft'],['↓','ArrowDown'],['→','ArrowRight']].forEach(x=>add('arrows',...x));
[['Num','NumLock'],['/','/'],['*','*'],['-','-'],['7','7'],['8','8'],['9','9'],['+','+'],['4','4'],['5','5'],['6','6'],['1','1'],['2','2'],['3','3'],['Enter','Enter'],['0','0'],['.','.']].forEach(x=>add('numpad',...x))}
build();
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab))});
$('connectForm').onsubmit=e=>{e.preventDefault();let code=$('pairCode').value.trim();let scheme=location.protocol==='https:'?'wss:':'ws:';ws?.close();ws=new WebSocket(`${scheme}//${location.host}/ws/phone`);status('Connecting…');ws.onopen=()=>ws.send(JSON.stringify({type:'auth',role:'phone',code}));ws.onmessage=e=>{let d=JSON.parse(e.data);if(d.type==='status')status(d.message);if(d.type==='error')status(d.message)};ws.onclose=()=>status('Disconnected');ws.onerror=()=>status('Connection error')};
$('release').onclick=release;$('disconnect').onclick=()=>{release();ws?.close();status('Disconnected')};window.onblur=release;
window.addEventListener('keydown',e=>{if(document.activeElement.tagName==='INPUT')return;let k=e.key===' '?'Space':e.key;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();kd(k)});window.addEventListener('keyup',e=>ku(e.key===' '?'Space':e.key));
const pad=$('pad');pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);last={x:e.clientX,y:e.clientY}};pad.onpointermove=e=>{if(!last)return;let dx=e.clientX-last.x,dy=e.clientY-last.y;last={x:e.clientX,y:e.clientY};send({event:'mouse_move',dx:Math.round(dx*1.7),dy:Math.round(dy*1.7)})};function end(){last=null}pad.onpointerup=end;pad.onpointercancel=end;
document.querySelectorAll('[data-mouse]').forEach(b=>{let button=b.dataset.mouse;b.onclick=()=>{if(button==='left'){drag=!drag;send({event:'mouse_click',button,down:drag});b.classList.toggle('active',drag)}else{send({event:'mouse_click',button,down:true});send({event:'mouse_click',button,down:false})}}});
$('stop').onclick=()=>{if(drag){send({event:'mouse_click',button:'left',down:false});drag=false;document.querySelector('[data-mouse=left]').classList.remove('active')}};
$('up').onclick=()=>send({event:'mouse_scroll',amount:3});$('down').onclick=()=>send({event:'mouse_scroll',amount:-3});
