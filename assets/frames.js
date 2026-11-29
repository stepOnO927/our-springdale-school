const dialog=document.querySelector('#frame-view');
const plates=[...document.querySelectorAll('.plate')];
const filters=[...document.querySelectorAll('[data-filter]')];
const screen=dialog.querySelector('.view-image img');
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
  document.querySelector('.frame-count').textContent=visible.length+(visible.length===1?' photograph':' photographs');
  for(const section of document.querySelectorAll('.snow,.frames-cover,.frame-grid'))section.hidden=!section.querySelector('.plate:not([hidden])');
}
motif.onchange=()=>filter(activeCategory);
const zoom=dialog.querySelector('[data-zoom]');
function setZoom(active){
  dialog.classList.toggle('enlarged',active);
  zoom.setAttribute('aria-pressed',String(active));
  zoom.textContent=active?'Fit image':'Zoom in';
  const item=visible[current];
  const img=item.querySelector('img');
  const width=Number(img.getAttribute('width'));
  screen.style.setProperty('--full-width',width+'px');
  screen.sizes=active?width+'px':Math.ceil(Math.min(innerWidth,innerHeight*width/Number(img.getAttribute('height'))))+'px';
  const stage=screen.parentElement;
  stage.scrollTop=0;stage.scrollLeft=0;
}
zoom.onclick=()=>setZoom(!dialog.classList.contains('enlarged'));
screen.ondblclick=zoom.onclick;
function show(index){
  current=(index+visible.length)%visible.length;
  const item=visible[current],thumb=item.querySelector('img');
  activate(thumb);
  screen.removeAttribute('srcset');
  setZoom(false);
  dialog.querySelector('[data-print-id]').textContent=item.dataset.id;
  screen.src=item.querySelector('button').dataset.full;
  screen.alt=thumb.alt;
  dialog.querySelector('[data-title]').textContent=item.querySelector('.plate-name').textContent;
  dialog.querySelector('[data-credit]').textContent=item.querySelector('.plate-credit').textContent;
  dialog.querySelector('[data-counter]').textContent=(current+1)+' / '+visible.length;
  screen.getAnimations().forEach(animation=>animation.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)screen.animate([{opacity:.35,clipPath:'inset(0 4% 0 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:320,easing:'ease-out'});
}
filters.forEach(b=>b.onclick=()=>filter(b.dataset.filter));
plates.forEach(p=>p.querySelector('button').onclick=e=>{opener=e.currentTarget;dialog.showModal();show(visible.indexOf(p));dialog.querySelector('[data-close]').focus()});
dialog.querySelector('[data-close]').onclick=()=>dialog.close();
dialog.onclose=()=>opener?.focus();
dialog.querySelector('[data-next]').onclick=()=>show(current+1);
dialog.querySelector('[data-prev]').onclick=()=>show(current-1);
dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();return}if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}};
let start;
const stage=dialog.querySelector('.view-image');
stage.ontouchstart=e=>{start=!dialog.classList.contains('enlarged')&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null};
stage.ontouchcancel=()=>{start=null};
stage.ontouchend=e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy))show(current+(dx<0?1:-1))};
filter('All');





