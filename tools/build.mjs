// Builds _site/ from sites.json. Needs Node 20+, no packages.
//   node tools/build.mjs            fetch each live book's chapter list, then build
//   node tools/build.mjs --offline  use the saved lists in catalog.json
import fs from 'node:fs';
import { toChapters } from './catalog.mjs';

const root = new URL('..', import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), 'utf8');
const sites = JSON.parse(read('sites.json'));
const catalog = JSON.parse(read('catalog.json'));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const STATUS = { live: 'Open', building: 'In progress', planned: 'Not yet written' };

for (const s of sites) {
  if (!STATUS[s.status]) throw new Error(`${s.id}: status must be live, building or planned`);
  if (!s.index || s.status !== 'live' || process.argv.includes('--offline')) continue;
  try {
    const r = await fetch(new URL(s.index, s.url + '/'), { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const list = toChapters(await r.json());
    if (!list.length) throw new Error('no chapters found');
    catalog[s.id] = list;
    console.log(`${s.id}: ${list.length} chapters`);
  } catch (e) {
    console.warn(`::warning::${s.id}: kept the saved chapter list (${e.message})`);
  }
}
fs.writeFileSync(new URL('catalog.json', root), JSON.stringify(catalog, null, 1) + '\n');

// The row of atoms along a layer's top edge. How full the row is shows the status.
const FILL = { live: '11111111', building: '11011010', planned: '00100000' };
const atoms = s => {
  const cells = [...FILL[s.status]].map((on, i) =>
    `<circle cx="${i * 44 + 22}" cy="24" r="21" class="${on === '1' ? 'on' : 'off'}"/>` +
    (on === '1' ? `<ellipse cx="${i * 44 + 16}" cy="14" rx="7" ry="4.5" class="shine" transform="rotate(-28 ${i * 44 + 16} 14)"/>` : '')).join('');
  return `<svg class="atoms" aria-hidden="true" width="100%" height="24"><defs><pattern id="p-${s.id}" width="352" height="46" patternUnits="userSpaceOnUse">${cells}</pattern></defs><rect width="100%" height="24" fill="url(#p-${s.id})"/></svg>`;
};

const link = (href, text, cls = '') => href ? `<a${cls} href="${esc(href)}">${text}</a>` : `<span${cls}>${text}</span>`;

const layer = s => {
  const live = s.status === 'live';
  const at = href => live ? new URL(href, s.url + '/').href : '';
  const host = new URL(s.url).host;
  const chapters = (catalog[s.id] || []).map(c =>
    `<li class="item"><span class="n">${c.n}</span><div>${link(at(c.href), esc(c.title), ' class="t"')}` +
    `<ul class="secs" hidden>${c.sections.map(x => `<li hidden>${link(at(x.href), esc(x.title))}</li>`).join('')}</ul></div></li>`).join('');
  const pages = (s.pages || []).map(p =>
    `<li class="item"><div>${link(live && p.path ? at(p.path) : p.current, esc(p.title), ' class="t"')}</div></li>`).join('');
  const go = live ? link(s.url, `Open ${host}`, ' class="go"')
    : s.current ? link(s.current, 'Visit the current site', ' class="go"') : '';
  return `<section class="layer ${s.id} ${s.status}" id="${s.id}">${atoms(s)}<div class="in">
<div class="head"><h2>${esc(s.title)}</h2><p class="host">${host}</p><p class="status">${STATUS[s.status]}</p></div>
<div class="body"><p class="about">${esc(s.about)}</p>${chapters ? `<ol class="list">${chapters}</ol>` : pages ? `<ul class="list">${pages}</ul>` : ''}${go}</div>
</div></section>`;
};

const nav = sites.map(s => `<a href="#${s.id}">${esc(s.title)}</a>`).join('');
const html = read('src/index.html')
  .replace('<!--NAV-->', () => nav)
  .replace('<!--LAYERS-->', () => sites.map(layer).join('\n'))
  .replace('<!--YEAR-->', () => String(new Date().getFullYear()));
fs.mkdirSync(new URL('_site/', root), { recursive: true });
fs.writeFileSync(new URL('_site/index.html', root), html);
for (const f of ['style.css', 'app.js', 'wordmark-light.svg', 'icon.svg', 'favicon-32.png', 'apple-touch-icon.png']) fs.copyFileSync(new URL('src/' + f, root), new URL('_site/' + f, root));
console.log(`built ${sites.length} layers`);
