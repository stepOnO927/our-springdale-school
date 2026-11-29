const dialog=document.querySelector('#frame-view');
const plates=[...document.querySelectorAll('.plate')];
const filters=[...document.querySelectorAll('[data-filter]')];

function activate(img){
  if(!img.dataset.src)return;
  img.srcset=img.dataset.srcset;
  img.src=img.dataset.src;
  delete img.dataset.src;
  delete img.dataset.srcset;
}
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){activate(target);observer.unobserve(target)}
},{rootMargin:'120px 0px'}):null;
for(const img of document.querySelectorAll('img[data-src]')){
  if(observer)observer.observe(img);else activate(img);
}
let visible=plates.slice(),current=0,opener;
let activeCategory='All';
const motif=document.querySelector('.frame-motif select');
function filter(category){
  activeCategory=category;
  for(const item of plates)item.hidden=(category!=='All'&&item.dataset.category!==category)||(motif.value!==''&&item.dataset.motif!==motif.value);
  visible=plates.filter(item=>!item.hidden);
  for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.filter===category));
  document.querySelector('.frame-count').textContent=window.springdaleLanguage.count(visible.length,'photograph');
  for(const section of document.querySelectorAll('.snow,.frames-cover,.frame-grid'))section.hidden=!section.querySelector('.plate:not([hidden])');
}
motif.onchange=()=>filter(activeCategory);
const stage=dialog.querySelector('.view-image');
const statusLine=dialog.querySelector('[data-state]');
const retry=dialog.querySelector('[data-retry]');
const zoom=dialog.querySelector('[data-zoom]');
let pending, neighbors=[], displayed=-1;

function cancelNeighbors(){
  for(const image of neighbors){image.removeAttribute('srcset');image.removeAttribute('src')}
  neighbors=[];
}
function imageFor(item, enlarged, thumbnail=false){
  const source=item.querySelector('img');
  const image=new Image();
  const width=Number(source.getAttribute('width')),height=Number(source.getAttribute('height'));
  image.decoding='async';
  image.alt=source.alt;
  image.dataset.id=item.dataset.id;
  image.style.setProperty('--full-width',width+'px');
  if(!thumbnail){
    image.sizes=(enlarged?width:Math.ceil(Math.min(stage.clientWidth,stage.clientHeight*width/height)))+'px';
    const candidates=source.dataset.srcset||source.srcset;
    if(candidates)image.srcset=candidates;
  }
  image.src=thumbnail?(source.dataset.src||source.getAttribute('src')):item.querySelector('button').dataset.full;
  return image;
}
function setState(message,canRetry=false){
  statusLine.textContent=window.springdaleLanguage.text(message);
  retry.hidden=!canRetry;
}
function cancel(){
  pending?.abort();
  pending=null;
}
async function show(index,enlarged=false){
  current=(index+visible.length)%visible.length;
  cancel();
  cancelNeighbors();
  const request=new AbortController();
  pending=request;
  const item=visible[current];
  const load=async thumbnail=>{
    const image=imageFor(item,enlarged,thumbnail);
    const abort=()=>{image.removeAttribute('srcset');image.removeAttribute('src')};
    request.signal.addEventListener('abort',abort,{once:true});
    try{await image.decode();return image}finally{request.signal.removeEventListener('abort',abort)}
  };
  setState('Loading photograph…');
  zoom.disabled=true;
  let image,preview=false;
  try{
    try{image=await load(false)}catch(error){
      if(request.signal.aborted)return;
      preview=true;
      image=await load(true);
    }
    if(request.signal.aborted||!dialog.open)return;
    displayed=current;
    stage.replaceChildren(image);
    dialog.classList.toggle('enlarged',enlarged&&!preview);
    stage.scrollTo(0,0);
    zoom.disabled=preview;
    zoom.setAttribute('aria-pressed',String(enlarged&&!preview));
    zoom.textContent=window.springdaleLanguage.text(enlarged&&!preview?'Fit image':'Zoom in');
    for(const [key,value] of Object.entries({
      'print-id':item.dataset.id,title:item.querySelector('.plate-name').textContent,
      category:[item.dataset.category,item.dataset.locationEvidence].map(window.springdaleLanguage.text).join(' · '),
      credit:item.querySelector('.plate-credit').textContent,counter:(current+1)+' / '+visible.length
    }))dialog.querySelector('[data-'+key+']').textContent=value;
    setState(preview?'Preview resolution. Full image unavailable.':'',preview);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)image.animate([{opacity:.65},{opacity:1}],{duration:180});
    for(const offset of new Set([1,visible.length-1])){
      const next=visible[(current+offset)%visible.length];
      if(next!==item)neighbors.push(imageFor(next,false));
    }
  }catch(error){
    if(!request.signal.aborted)setState('Could not load this photograph.',true);
  }
}
zoom.onclick=()=>show(displayed,!dialog.classList.contains('enlarged'));
stage.ondblclick=()=>{if(!zoom.disabled)zoom.click()};
retry.onclick=()=>show(current);
filters.forEach(b=>b.onclick=()=>filter(b.dataset.filter));
plates.forEach(p=>p.querySelector('button').onclick=e=>{
  opener=e.currentTarget;dialog.showModal();show(visible.indexOf(p));dialog.querySelector('[data-close]').focus()
});
dialog.querySelector('[data-close]').onclick=()=>dialog.close();
dialog.onclose=()=>{
  if(dialog.open)return;
  cancel();cancelNeighbors();stage.replaceChildren();displayed=-1;
  for(const el of dialog.querySelectorAll('[data-counter],[data-title],[data-print-id],[data-credit],[data-category]'))el.textContent='';
  dialog.classList.remove('enlarged');opener?.focus();
};
dialog.querySelector('[data-next]').onclick=()=>show(current+1);
dialog.querySelector('[data-prev]').onclick=()=>show(current-1);
dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();return}if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}};
let start;
stage.addEventListener('touchstart',e=>{start=!dialog.classList.contains('enlarged')&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
stage.addEventListener('touchcancel',()=>{start=null});
stage.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy))show(current+(dx<0?1:-1))});
filter('All');

