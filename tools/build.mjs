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

const link = (href, text) => href ? `<a href="${esc(href)}">${text}</a>` : text;

const item = s => {
  const live = s.status === 'live';
  const at = path => new URL(path, s.url + '/').href;
  const home = live ? s.url : s.current;
  const name = esc(s.title);
  const inside = (catalog[s.id] || []).map(c =>
    `<li><span class="n">${c.n}</span><span>${link(live && at(c.href), esc(c.title))}</span></li>`).join('') ||
    (s.pages || []).map(p => `<li>${link(live && p.path ? at(p.path) : p.current, esc(p.title))}</li>`).join('');
  // A site with no address yet shows its status, and its whole row opens the list.
  const note = home ? '' : `<span class="note">${STATUS[s.status]}</span>`;
  const label = home ? `<a class="name" href="${esc(home)}">${name}</a>` : `<span class="name">${name}</span>`;
  if (!inside) return `<li class="top" id="${s.id}">${label}${note}</li>`;
  const list = `<ul class="in">${inside}</ul>`;
  return `<li class="top" id="${s.id}">` + (home
    ? `${label}<details><summary class="plus" aria-label="Pages in ${name}"></summary>${list}</details>`
    : `<details><summary>${label}${note}<span class="plus"></span></summary>${list}</details>`) + '</li>';
};

// Neighbouring sites with the same "section" share one menu item, open at first.
const menu = [];
for (const s of sites) {
  const last = menu.at(-1);
  if (s.section && last?.section === s.section) last.items.push(item(s));
  else menu.push({ section: s.section, items: [item(s)] });
}
const row = m => !m.section ? m.items.join('')
  : `<li class="top"><details open><summary><span class="name">${esc(m.section)}</span><span class="plus"></span></summary><ul class="sub">${m.items.join('')}</ul></details></li>`;

const html = read('src/index.html')
  .replace('<!--MENU-->', () => menu.map(row).join('\n'))
  .replace('<!--YEAR-->', () => String(new Date().getFullYear()));
fs.mkdirSync(new URL('_site/', root), { recursive: true });
fs.writeFileSync(new URL('_site/index.html', root), html);
for (const f of ['barrylab.css', 'wordmark-light.svg', 'icon.svg', 'favicon-32.png', 'apple-touch-icon.png']) fs.copyFileSync(new URL('src/' + f, root), new URL('_site/' + f, root));
console.log(`built ${sites.length} menu items`);
