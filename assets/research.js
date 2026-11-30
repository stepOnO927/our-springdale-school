(() => {
  const form = document.querySelector('.archive-filter');
  if (!form) return;
  const {text,count:formatCount}=window.springdaleLanguage;
  const rows = Array.from(document.querySelectorAll('.catalogue-row'));
  const count = document.querySelector('#archive-count');
  function filter() {
    const search = form.querySelector('input').value.trim().toLowerCase();
    const period = form.querySelector('#archive-period').value;
    const kind = form.querySelector('#archive-type').value;
    let matches = 0;
    for (const row of rows) {
      row.hidden = !(row.textContent.toLowerCase().includes(search)
        && (!period || period === row.dataset.era)
        && (!kind || kind === row.dataset.kind));
      if (!row.hidden) matches++;
    }
    count.textContent = matches ? formatCount(matches,'record') : text('No matching records. Try another search or period.');
  }
  form.addEventListener('input', filter);
  form.addEventListener('change', filter);
  form.addEventListener('submit', event => { event.preventDefault(); filter(); });
  filter();
  const photo = document.querySelector('.enlarge-photo');
  if (!photo) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'plate-viewer';
  viewer.setAttribute('aria-label', text('New Windsor aerial photograph'));
  const controls = document.createElement('div');
  controls.className = 'plate-controls';
  const close = document.createElement('button');
  close.textContent = text('Close photograph ×');
  const zoom = document.createElement('button');
  zoom.textContent = text('View at full size');
  zoom.setAttribute('aria-pressed', 'false');
  controls.append(zoom, close);
  const viewport = document.createElement('div');
  viewport.className = 'plate-scroll';
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label', text('Photograph. Use arrow keys to pan at full size.'));
  const picture = photo.querySelector('img').cloneNode();
  viewport.append(picture);
  const credit = document.createElement('p');
  credit.textContent = photo.closest('figure').querySelector('figcaption').textContent;
  viewer.append(controls, viewport, credit);
  document.body.append(viewer);
  photo.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    viewport.classList.remove('full');
    zoom.textContent = text('View at full size');
    zoom.setAttribute('aria-pressed', 'false');
    viewer.showModal();
    close.focus();
  });
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => photo.focus());
  zoom.addEventListener('click', () => {
    const enlarged = viewport.classList.toggle('full');
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = text(enlarged ? 'Fit photograph' : 'View at full size');
    viewport.focus();
  });
})();
