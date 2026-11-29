const menu=document.querySelector('#directory');
document.querySelector('#openMenu').onclick=()=>menu.showModal();
document.querySelector('#closeMenu').onclick=()=>menu.close();
window.addEventListener('pagehide',()=>{if(menu.open)menu.close()});

// Cross-document transitions can be skipped on history traversal or when
// the destination has an opaque origin (the offline review edition).
for(const event of ['pageswap','pagereveal']){
  window.addEventListener(event,({viewTransition})=>{
    viewTransition?.ready.catch(error=>{
      if(!['AbortError','InvalidStateError'].includes(error.name))throw error;
    });
  });
}
