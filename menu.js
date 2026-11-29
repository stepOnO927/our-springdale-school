const menu=document.querySelector('#directory');
document.querySelector('#openMenu').onclick=()=>menu.showModal();
document.querySelector('#closeMenu').onclick=()=>menu.close();
window.addEventListener('pagehide',()=>{if(menu.open)menu.close()});
