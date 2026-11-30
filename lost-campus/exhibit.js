(() => {
 'use strict';
 const root=document.querySelector('.lc');if(!root)return;
 const lang=document.documentElement.lang;
 const t=(en,zh,es)=>lang==='zh-CN'?zh:lang==='es'?es:en;
 const message=root.querySelector('[data-message]');
 const tell=value=>{if(message)message.textContent=value};
 const normalize=s=>s.toLocaleLowerCase().normalize('NFKD').replace(/\p{M}/gu,'');
 for(const catalog of root.querySelectorAll('[data-catalog]')){
  const query=catalog.querySelector('[data-query]'), selects=[...catalog.querySelectorAll('[data-filter]')],year=catalog.querySelector('[data-year]');
  const rows=[...catalog.querySelectorAll('[data-row]')].map(row=>[row,normalize(row.textContent+' '+(row.dataset.search||'')+' '+row.id)]);
  const filter=()=>{
   const q=normalize(query.value.trim()),topic=catalog.querySelector('[data-guide-select]')?.value;let total=0;
   for(const [row,index] of rows){const ok=(!topic||row.closest('[data-guide-topic]')?.dataset.guideTopic===topic)&&index.includes(q)&&selects.every(s=>!s.value||(row.dataset[s.dataset.filter]||'').split('|').includes(s.value))&&(!year||Number(row.dataset.year)>=Number(year.value));row.hidden=!ok;if(ok)total++}
   catalog.querySelector('[data-count]').textContent=total+' / '+rows.length+' · '+t('records shown','条记录可见','registros visibles');
   for(const group of catalog.querySelectorAll('.guide-series,.guide-topic'))group.hidden=!group.querySelector('[data-row]:not([hidden])');
   const empty=catalog.querySelector('[data-guide-empty]');if(empty)empty.hidden=total>0;
   if(year)catalog.querySelector('[data-year-output]').textContent=year.value;
  };
  const guideSelect=catalog.querySelector('[data-guide-select]');guideSelect?.addEventListener('change',filter);
  query.addEventListener('input',filter);selects.forEach(s=>s.addEventListener('change',filter));year?.addEventListener('input',filter);
  catalog.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{year.value=b.dataset.jump;filter();catalog.querySelector('[data-row]:not([hidden])')?.scrollIntoView({block:'start'})}));
  catalog.querySelector('[data-layout]')?.addEventListener('click',e=>{e.currentTarget.setAttribute('aria-pressed',String(catalog.querySelector('.rows').classList.toggle('grid')))});
  catalog.addEventListener('resetfilters',()=>{if(guideSelect)guideSelect.value='';query.value='';selects.forEach(s=>s.value='');if(year)year.value=year.min;filter()});filter();
 }
 function showHash(){
  let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
  if(id.startsWith('aerial-atlas-'))id='cmp-'+id.slice('aerial-atlas-'.length);
  const el=id&&document.getElementById(id);if(!el)return;
  if(el.hidden&&el.matches('[data-row]'))el.closest('[data-catalog]')?.dispatchEvent(new Event('resetfilters'));
  if(el.matches('details'))el.open=true;
  if(el.matches('.pair-block')){const picker=root.querySelector('[data-pair-select]');if(picker){picker.value=id;picker.dispatchEvent(new Event('change'))}}
  requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
 }
 root.addEventListener('click',async e=>{
  const b=e.target.closest('[data-copy]');if(b){try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent=t('Citation copied','已复制引用','Cita copiada')}catch{const range=document.createRange();range.selectNodeContents(b.parentElement.nextElementSibling);getSelection().removeAllRanges();getSelection().addRange(range);tell(t('Citation selected. Use Copy.','已选中引用，可复制。','Cita seleccionada. Usa Copiar.'))}}
 });
 const dlg=root.querySelector('[data-viewer]');
 if(dlg){const img=dlg.querySelector('img'),zoom=dlg.querySelector('[data-magnify]');let trigger;
  root.addEventListener('click',e=>{const a=e.target.closest('[data-zoom]');if(!a)return;e.preventDefault();trigger=a;img.src=a.href;img.alt=a.querySelector('img').alt;zoom.value=100;img.style.width='100%';dlg.showModal()});
  zoom.addEventListener('input',()=>img.style.width=zoom.value+'%');dlg.querySelector('[data-close]').onclick=()=>dlg.close();dlg.addEventListener('close',()=>trigger?.focus());
 }
 const map=root.querySelector('[data-map]');
 if(map){
  const el=s=>map.querySelector(s),layer=el('[data-layer]'),base=el('.base'),over=el('.overlay'),plane=el('.plane'),stage=el('.mapstage'),zoom=el('[data-mapzoom]'),opacity=el('[data-opacity]'),wipe=el('[data-wipe]');
  function blend(){if(over){over.style.opacity=opacity.value/100;over.style.clipPath='inset(0 '+(100-wipe.value)+'% 0 0)'}}
  const fallback=el('[data-fallback]');base.addEventListener('error',()=>fallback.hidden=false);base.addEventListener('load',()=>fallback.hidden=false||base.naturalWidth>0);
  over?.addEventListener('error',()=>fallback.hidden=false);
  function draw(){
   const op=layer.selectedOptions[0],aligned=op.dataset.mode==='aligned';fallback.hidden=true;
   base.src=op.dataset.src;base.alt=op.textContent;el('[data-credit]').textContent=op.dataset.credit;el('[data-original]').href=op.dataset.url;
   const useOverlay=aligned&&layer.value!=='2021'&&over;el('[data-overlay-controls]').hidden=!useOverlay;if(over)over.hidden=!useOverlay;
   el('[data-sheet-guide]').hidden=aligned;el('[data-method]').textContent=aligned?op.dataset.scale+' · '+t('North up; shared envelope, positional error unknown.','上北，同一取景范围；实际定位误差未知。','Norte arriba; misma extensión, error posicional desconocido.'):t('Original sheet · printed scale bar · no ground control points.','原始图幅 · 图中附比例尺 · 未使用地面控制点。','Hoja original · escala gráfica impresa · sin puntos de control.');
   const pins=el('[data-pins]');pins.replaceChildren();
   const add=(x,y,target,label)=>{const a=document.createElement('a');a.className='pin';a.href=target;a.textContent=label;a.style.left=x+'%';a.style.top=y+'%';pins.append(a)};
   if(!aligned){const file=location.pathname.split('/').at(-1)||'index.html';if(op.dataset.street)add(layer.value==='1922'?53:45,layer.value==='1904'?61:layer.value==='1910'?47:59,'#pl-main-street','Main St.');if(layer.value==='1922'&&op.dataset.college){add(74,44,'#pl-old-main',t('Blue Ridge College · 1922 map','蓝岭学院 · 1922 图载','Blue Ridge College · plano de 1922'))}}
   zoom.value=100;plane.style.width='100%';stage.scrollTo(0,0);blend();
  }
  zoom.oninput=()=>plane.style.width=zoom.value+'%';layer.onchange=draw;opacity.oninput=blend;wipe.oninput=blend;
  map.querySelectorAll('[data-pan]').forEach(b=>b.onclick=()=>stage.scrollBy(...b.dataset.pan.split(',').map(Number)));
  let drag;stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('a'))return;drag={x:e.clientX,y:e.clientY,l:stage.scrollLeft,t:stage.scrollTop};stage.setPointerCapture(e.pointerId)});
  stage.addEventListener('pointermove',e=>{if(drag)stage.scrollTo(drag.l+drag.x-e.clientX,drag.t+drag.y-e.clientY)});stage.addEventListener('lostpointercapture',()=>drag=null);
  draw();
 }
 const picker=root.querySelector('[data-pair-select]');
 if(picker){const pairs=[...root.querySelectorAll('.pair-block')];const choose=()=>pairs.forEach(p=>p.hidden=p.id!==picker.value);picker.onchange=choose;choose();
  for(const p of pairs){const range=p.querySelector('[data-split]'),frame=p.querySelector('.pair'),img=frame.querySelectorAll('img')[1];function update(){img.style.clipPath='inset(0 '+(100-range.value)+'% 0 0)';frame.style.setProperty('--split',range.value+'%')}
   range.oninput=update;
   frame.addEventListener('pointerdown',e=>{frame.setPointerCapture(e.pointerId);const set=x=>{const b=frame.getBoundingClientRect();range.value=Math.round((x-b.left)*100/b.width);update()};set(e.clientX);frame.onpointermove=ev=>set(ev.clientX);frame.onlostpointercapture=()=>frame.onpointermove=null});
   p.querySelector('[data-full]').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await p.requestFullscreen()}catch{p.classList.toggle('expanded')}};
   for(const photo of frame.querySelectorAll('img'))photo.addEventListener('error',()=>{p.querySelector('small').prepend(t('Image unavailable. Original sources below. ','图像未能加载。原始来源见下方。','Imagen no disponible. Fuentes a continuación. '))},{once:true})
  }
 }
 addEventListener('hashchange',showHash);showHash();
})();
