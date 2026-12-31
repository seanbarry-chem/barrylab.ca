// Filters the stack as you type. The page is complete without this script.
{
  const q = document.getElementById('q'), count = document.getElementById('count');
  const layers = [...document.querySelectorAll('.layer')];
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const own = l => norm(l.querySelector('h2').textContent + ' ' + l.querySelector('.about').textContent);
  const run = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    const hit = t => words.every(w => t.includes(w));
    let found = 0, inLayers = 0;
    for (const l of layers) {
      let here = 0;
      for (const item of l.querySelectorAll('.item')) {
        const title = !words.length || hit(norm(item.querySelector('.t').textContent));
        let secs = 0;
        for (const s of item.querySelectorAll('.secs li')) {
          s.hidden = !words.length || !hit(norm(s.textContent));
          if (!s.hidden) secs++;
        }
        const list = item.querySelector('.secs');
        if (list) list.hidden = !secs;
        item.hidden = !title && !secs;
        if (words.length) here += secs + (title ? 1 : 0);
      }
      const self = words.length > 0 && !here && hit(own(l));
      if (self) { here = 1; for (const i of l.querySelectorAll('.item')) i.hidden = false; }
      l.classList.toggle('miss', words.length > 0 && !here);
      found += here; if (here) inLayers++;
    }
    count.textContent = !words.length ? '' : !found ? 'Nothing matches. Try one shorter word.'
      : `${found} ${found === 1 ? 'match' : 'matches'} in ${inLayers} ${inLayers === 1 ? 'site' : 'sites'}`;
  };
  q.addEventListener('input', run);
  document.getElementById('find').addEventListener('submit', e => {
    e.preventDefault();
    document.querySelector('.layer:not(.miss)')?.scrollIntoView();
  });
  run();
}
