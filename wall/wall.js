const el=id=>document.getElementById(id);
let marks=[], strokes=[], active=false, ready=false;
const pad=el('pad'), form=el('submission');
function paint(canvas,lines,ink){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.lineJoin=ctx.lineCap='round';
 for(const stroke of lines){ctx.beginPath();for(const [i,[x,y]] of stroke.entries()){const a=w*x/1000,b=h*y/1000;if(i===0){ctx.moveTo(a-.01,b);}ctx.lineTo(a,b);}ctx.stroke();}
}
function point(e){const r=pad.getBoundingClientRect();return [[e.clientX-r.left,r.width],[e.clientY-r.top,r.height]].map(([v,max])=>Math.max(0,Math.min(1000,Math.round(1000*v/max))));}
pad.onpointerdown=e=>{if(active||strokes.length>=80||strokes.flat().length>=1800)return;pad.setPointerCapture(e.pointerId);active=true;strokes.push([point(e)]);paint(pad,strokes,form.ink.value);};
pad.onpointermove=e=>{if(active&&pad.hasPointerCapture(e.pointerId)&&strokes.flat().length<1800){strokes.at(-1).push(point(e));paint(pad,strokes,form.ink.value);}};
pad.onlostpointercapture=()=>active=false;
el('clear').onclick=()=>{strokes=[];paint(pad,strokes,form.ink.value);};
form.ink.onchange=()=>paint(pad,strokes,form.ink.value);
function renderMark(container,m,large){
 container.style.color=m.ink;container.style.fontFamily=m.font;
 if(m.drawing.length){const c=document.createElement('canvas');c.width=600;c.height=180;c.setAttribute('aria-hidden','true');container.append(c);paint(c,m.drawing,m.ink);}
 const title=document.createElement(large?'h2':'span');title.textContent=m.name;container.append(title);
 if(large){for(const value of [m.message,m.day]){const p=document.createElement('p');p.textContent=value;container.append(p);}}
}
function display(){
 const b=el('board');b.replaceChildren();
 const filtered=marks.filter(m=>m.day.startsWith(el('year').value)&&(m.name+' '+m.message).toLowerCase().includes(el('search').value.toLowerCase()));
 for(const m of filtered){const node=document.createElement('button');node.className='mark';node.style.setProperty('--tilt',(m.id%9-4)+'deg');renderMark(node,m,false);node.onclick=()=>{const article=el('zoom').querySelector('article');article.replaceChildren();renderMark(article,m,true);el('zoom').showModal();};b.append(node);}
 if(!filtered.length){const empty=document.createElement('em');empty.textContent=marks.length?'No matching marks.':ready?'The first page is still blank.':'A page held open.';b.append(empty);}
}
el('search').oninput=el('year').onchange=display;
for(const btn of document.querySelectorAll('.close'))btn.onclick=()=>btn.closest('dialog').close();
el('open').onclick=()=>el('editor').showModal();
async function post(path,data){const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await res.json();if(!res.ok)throw Error(result.message);return result;}
form.onsubmit=async e=>{
 e.preventDefault();el('submit').disabled=true;const out=form.querySelector('output');
 try{const p=Object.fromEntries(new FormData(form));const r=await post('/api/wall',{...p,consent:form.consent.checked,drawing:strokes,challenge:p['cf-turnstile-response']});out.textContent='Received for review. Save this private removal code before closing: '+r.token;form.reset();el('clear').click();}
 catch(err){out.textContent=err.message;}finally{el('submit').disabled=false;window.turnstile?.reset();}
};
el('removal').onsubmit=async e=>{e.preventDefault();const f=e.target;try{f.querySelector('output').textContent=(await post('/api/removal',{token:f.token.value.trim()})).message;f.reset();await load(false);}catch(err){f.querySelector('output').textContent=err.message;}};
async function load(first=true){try{
 const res=await fetch('/api/wall');if(!res.ok)throw Error();const data=await res.json();ready=true;marks=data.marks;
 el('year').replaceChildren(new Option('All years',''));for(const y of new Set(marks.map(m=>m.day.slice(0,4))))el('year').add(new Option(y,y));
 el('mode').textContent=data.mode==='local'?'Local development guestbook · submissions stay in this database.':'Approved entries from the guestbook.';
 if(first&&data.siteKey){const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.onload=()=>turnstile.render('#challenge',{sitekey:data.siteKey});document.head.append(script);}
 }catch{el('mode').textContent='The guestbook service is offline. Submissions are paused.';el('open').disabled=true;el('removal').querySelector('button').disabled=true;}display();}
load();
