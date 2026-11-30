(() => {
  function enhance(atlas) {
    const frames=[...atlas.querySelectorAll('.tn-frame')];
    const picker=atlas.querySelector('.tn-picker');
    const select=picker.querySelector('select');
    function showSelected() {
      frames.forEach((frame,index)=>{frame.hidden=index!==select.selectedIndex;});
    }
    function enhanceFrame(frame) {
      const stage=frame.querySelector('.tn-stage');
      const range=frame.querySelector('[data-tn-range]');
      const button=frame.querySelector('[data-tn-full]');
      const output=frame.querySelector('output');
      let modal=null;
      const position=document.createComment('comparison position');
      frame.before(position);
      function draw(value) {
        const pct=Math.min(100,Math.max(0,Math.round(value)));
        range.value=String(pct);
        stage.style.setProperty('--tn-portion',pct+'%');
        range.setAttribute('aria-valuetext',pct+atlas.dataset.tnValue);
        output.value=pct+'%';
      }
      function move(event) {
        const bounds=stage.getBoundingClientRect();
        if(bounds.width>0)draw(100*(event.clientX-bounds.left)/bounds.width);
      }
      range.addEventListener('input',()=>draw(+range.value));
      let dragging=null;
      stage.addEventListener('pointerdown',event=>{
        if(!event.isPrimary || event.button!==0)return;
        dragging=event.pointerId;
        stage.setPointerCapture(event.pointerId);
        move(event);
      });
      window.addEventListener('pointermove',event=>{
        if(event.pointerId===dragging)move(event);
      });
      window.addEventListener('pointerup',event=>{
        if(event.pointerId!==dragging)return;
        move(event);
        dragging=null;
        if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
      });
      window.addEventListener('pointercancel',event=>{
        if(event.pointerId===dragging)dragging=null;
      });
      function fullscreenLabel() {
        button.textContent=(document.fullscreenElement===frame || modal)?button.dataset.exit:button.dataset.enter;
      }
      document.addEventListener('fullscreenchange',fullscreenLabel);
      button.addEventListener('click',async ()=>{
        if(modal){modal.close();return;}
        if(document.fullscreenElement===frame){await document.exitFullscreen();return;}
        if(frame.requestFullscreen){
          try{await frame.requestFullscreen();return;}catch{/* Use the native dialog when element fullscreen is unavailable. */}
        }
        const dialog=document.createElement('dialog');
        if(typeof dialog.showModal!=='function')return;
        modal=dialog;
        dialog.className='tn-modal';
        dialog.setAttribute('aria-label',frame.querySelector('h3').textContent);
        document.body.append(dialog);
        dialog.append(frame);
        dialog.addEventListener('close',()=>{
          position.after(frame);
          dialog.remove();
          modal=null;
          fullscreenLabel();
          button.focus();
        },{once:true});
        dialog.showModal();
        fullscreenLabel();
        button.focus();
      });
      function imageFailure(){
        stage.classList.remove('tn-interactive');
        frame.querySelector('.tn-error').hidden=false;
        range.disabled=true;
      }
      stage.classList.add('tn-interactive');
      frame.classList.add('tn-ready');
      stage.querySelectorAll('img').forEach(img=>{
        img.addEventListener('error',imageFailure);
        if(img.complete && !img.naturalWidth)imageFailure();
      });
    }
    frames.forEach(enhanceFrame);
    select.addEventListener('change',showSelected);
    picker.hidden=false;
    showSelected();
  }
  document.querySelectorAll('.tn-atlas').forEach(enhance);
})();
