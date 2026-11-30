(() => {
  const lang=document.documentElement.lang;
  const editions={en:'index.html','zh-CN':'index.zh.html',es:'index.es.html'};
  const key='our-springdale.language';
  const current=new URL(location.href);
  const explicit=current.searchParams.get('lang');
  const localeOf=value=>value==='zh'?'zh-CN':Object.hasOwn(editions,value)?value:null;
  try {
    const preferred=localeOf(explicit) || (lang==='en' ? localeOf(localStorage.getItem(key)) : null);
    if(preferred && preferred!==lang){
      const next=new URL('./'+editions[preferred],current);
      next.search=current.search;next.hash=current.hash;
      location.replace(next);
    }else localStorage.setItem(key,lang);
  }catch{/* The edition links also work when browser storage is unavailable. */}
  function updateLinks(){
    document.querySelectorAll('.languages [hreflang]').forEach(link=>{
      const target=new URL(link.getAttribute('href'),location.href);
      target.search=location.search;
      if(link.hreflang==='en')target.searchParams.set('lang','en');
      else target.searchParams.delete('lang');
      target.hash=location.hash;
      link.href=target.href;
    });
  }
  document.addEventListener('DOMContentLoaded',updateLinks);
  window.addEventListener('hashchange',updateLinks);
  document.addEventListener('click',event=>{
    if(event.target.closest?.('.languages a[hreflang]'))updateLinks();
  },true);
  const messages={
    'Loading photograph…':['正在加载照片…','Cargando fotografía…'],
    'Fit image':['适应屏幕','Ajustar a la pantalla'],
    'Zoom in':['放大','Ampliar'],
    'Preview resolution. Full image unavailable.':['已显示预览图，暂时无法加载大图。','Se muestra la vista previa. La imagen completa no está disponible.'],
    'Could not load this photograph.':['这张照片加载失败。','No se pudo cargar esta fotografía.'],
    'On Campus':['校园内','En el campus'],'Around Town':['小镇周边','Por el pueblo'],
    'Beyond Campus':['校园以外','Fuera del campus'],'Unclassified':['地点待定','Sin clasificar'],
    'Place unconfirmed':['地点待确认','Lugar sin confirmar'],
    'Provisional catalogue location':['地点依目录暂定','Ubicación provisional del catálogo'],
    'Collection catalogue · exact site unverified':['依馆藏目录分类 · 具体地点待核实','Según el catálogo · lugar exacto sin verificar'],
    'Collection catalogue':['馆藏目录','Catálogo de la colección'],
    'No matching records. Try another search or period.':['没有匹配记录，请更换关键词或时期。','No hay coincidencias. Prueba con otra búsqueda o periodo.'],
    'New Windsor aerial photograph':['新温莎航拍图','Fotografía aérea de New Windsor'],
    'Close photograph ×':['关闭照片 ×','Cerrar fotografía ×'],
    'View at full size':['查看原尺寸','Ver a tamaño completo'],
    'Fit photograph':['适应屏幕','Ajustar a la pantalla'],
    'Photograph. Use arrow keys to pan at full size.':['照片。查看原尺寸时可用方向键移动。','Fotografía. Usa las flechas para desplazarte a tamaño completo.']
  };
  function text(value){return lang==='en'?value:messages[value]?.[lang==='es'?1:0]??value}
  function count(n,kind){
    if(lang==='zh-CN')return n+(kind==='record'?' 条记录':' 张作品');
    const word=lang==='es'?(kind==='record'?'registro':'fotografía'):kind;
    return n+' '+word+(n===1?'':'s');
  }
  window.springdaleLanguage={text,count};
})();
