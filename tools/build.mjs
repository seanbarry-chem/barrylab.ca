// Builds _site/ from sites.json and src/. Needs Node 20+, no packages.
import fs from 'node:fs';

const root = new URL('..', import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), 'utf8');
const sites = JSON.parse(read('sites.json'));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const STATUS = { live: 'Open', building: 'In progress', planned: 'Not yet written' };

// A site links to its new address once live, or to its current one until then.
// With neither, it shows its status instead.
const item = s => {
  if (!STATUS[s.status]) throw new Error(`${s.id}: status must be live, building or planned`);
  const home = s.status === 'live' ? s.url : s.current;
  const label = home ? `<a class="name" href="${esc(home)}">${esc(s.title)}</a>`
    : `<span class="name">${esc(s.title)}</span><span class="note">${STATUS[s.status]}</span>`;
  return `<li class="top" id="${s.id}">${label}</li>`;
};

// Neighbouring sites with the same "section" share one pull-down, open at first.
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
