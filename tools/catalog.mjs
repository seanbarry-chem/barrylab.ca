// Turns a Quarto book's search.json into [{n, title, href, sections:[{title, href}]}].
const SKIP = /^(learning outcomes|where the fundamentals are|check your understanding|further reading|references|summary)$/i;
const clean = s => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

export function toChapters(entries) {
  if (!Array.isArray(entries)) throw new Error('search index is not a list');
  const chapters = new Map();
  for (const e of entries) {
    const page = String(e.href || '').split('#')[0];
    const m = clean(e.title).match(/^(\d+)\s+(.+)$/); // only numbered chapters
    if (!m || !/^[\w./-]+$/.test(page)) continue;
    if (!chapters.has(page)) chapters.set(page, { n: +m[1], title: m[2], href: page, sections: [] });
    const title = clean(e.section).replace(/^[\d.]+\s+/, '');
    if (title && !SKIP.test(title)) chapters.get(page).sections.push({ title, href: String(e.href) });
  }
  return [...chapters.values()].sort((a, b) => a.n - b.n);
}
