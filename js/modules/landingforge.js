/* LandingForge business module — local-first landing page builder PWA.
   Block library (hero/features/CTA/FAQ/testimonial/pricing/footer/gallery) → property
   editing → responsive preview (desktop/mobile) → static HTML / ZIP export.
   Five self-built themes; brand kits + block packs (Pro). Free: up to 3 page exports per
   month with a corner badge. All blocks and themes are self-built; no Webflow / Framer /
   Carrd asset is reused. Local-first, no AI. */
export const MODULE = {
  id: 'landingforge',
  title: 'Landing',
  order: 40,
  async init(ctx) {
    const api = makeLandingForge(ctx);
    ctx.landingforge = api;
    return api;
  },
  render(el) {
    renderEditor(el);
  }
};

/* ------------------------------------------------------------------ */
const FREE_EXPORT_LIMIT = 3;
const EXPORT_PREFIX = 'landingforge_export_';
const THEMES = [
  { id: 'clean', label: 'Clean', bg: '#ffffff', ink: '#0f172a', accent: '#0f766e', font: 'sans-serif' },
  { id: 'dark', label: 'Dark', bg: '#0f172a', ink: '#f8fafc', accent: '#38bdf8', font: 'sans-serif' },
  { id: 'coral', label: 'Coral', bg: '#fff7f5', ink: '#292524', accent: '#e11d48', font: 'sans-serif' },
  { id: 'forest', label: 'Forest', bg: '#f0fdf4', ink: '#052e16', accent: '#16a34a', font: 'sans-serif' },
  { id: 'slate', label: 'Slate', bg: '#f8fafc', ink: '#0f172a', accent: '#475569', font: 'sans-serif' }
];
const BRAND_KITS = [
  { id: 'ocean', label: 'Ocean', theme: { bg: '#ffffff', ink: '#0f172a', accent: '#0e7490', font: 'sans-serif' } },
  { id: 'berry', label: 'Berry', theme: { bg: '#ffffff', ink: '#1c1917', accent: '#9d174d', font: 'sans-serif' } },
  { id: 'midnight', label: 'Midnight', theme: { bg: '#0f172a', ink: '#f8fafc', accent: '#818cf8', font: 'sans-serif' } },
  { id: 'warm', label: 'Warm', theme: { bg: '#fffbeb', ink: '#292524', accent: '#b45309', font: 'sans-serif' } },
  { id: 'graphite', label: 'Graphite', theme: { bg: '#f5f5f4', ink: '#1c1917', accent: '#292524', font: 'sans-serif' } }
];

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function monthKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function exportCount() {
  try { return parseInt(window.localStorage.getItem(EXPORT_PREFIX + monthKey()) || '0', 10) || 0; }
  catch (e) { return 0; }
}
function recordExport() {
  try { window.localStorage.setItem(EXPORT_PREFIX + monthKey(), String(exportCount() + 1)); } catch (e) {}
}
function themeById(id) { return THEMES.find((t) => t.id === id) || THEMES[0]; }
function uid() { return 'b_' + Math.random().toString(36).slice(2, 8); }

/* Block type metadata + default props. */
const BLOCK_TYPES = [
  { id: 'hero', label: 'Hero', props: () => ({ heading: 'Build your next launch', sub: 'A short, clear line about what you offer.', ctaLabel: 'Get started', ctaUrl: '#', items: [] }) },
  { id: 'features', label: 'Features', props: () => ({ title: 'Features', items: [{ title: 'Fast', text: 'Built to load quickly.' }, { title: 'Local', text: 'Everything stays on your device.' }, { title: 'Simple', text: 'No account needed.' }] }) },
  { id: 'cta', label: 'CTA', props: () => ({ heading: 'Ready to try it?', buttonLabel: 'Sign up', buttonUrl: '#', items: [] }) },
  { id: 'faq', label: 'FAQ', props: () => ({ title: 'FAQ', items: [{ q: 'Is there a free tier?', a: 'Yes — up to 3 exports per month.' }, { q: 'Is there a subscription?', a: 'No. Pro is a one-time payment.' }] }) },
  { id: 'testimonial', label: 'Testimonial', props: () => ({ title: 'What customers say', items: [{ quote: 'Simple and fast.', name: 'Alex', role: 'Founder' }] }) },
  { id: 'pricing', label: 'Pricing', props: () => ({ title: 'Pricing', items: [{ name: 'Free', price: '$0', feature: '3 exports / month' }, { name: 'Pro', price: '$49', feature: 'Unlimited exports' }] }) },
  { id: 'gallery', label: 'Gallery', props: () => ({ title: 'Gallery', items: [{ label: 'Shot 1' }, { label: 'Shot 2' }, { label: 'Shot 3' }] }) },
  { id: 'footer', label: 'Footer', props: () => ({ tagline: 'LandingForge', copyright: '© 2026 LandingForge', links: [{ label: 'Privacy', url: '#privacy' }], items: [] }) }
];

/* Block template packs (Pro): scenario presets. */
const BLOCK_PACKS = [
  { id: 'webinar', label: 'Webinar', title: 'Join the live webinar', blocks: [{ type: 'hero', props: { heading: 'Live webinar', sub: 'Reserve your seat.', ctaLabel: 'Register', ctaUrl: '#', items: [] } }, { type: 'features', props: { title: 'Agenda', items: [{ title: 'Intro', text: 'What you will learn.' }] } }] },
  { id: 'launch', label: 'Launch', title: 'Product launch', blocks: [{ type: 'hero', props: { heading: 'Product launch', sub: 'Coming soon.', ctaLabel: 'Join the waitlist', ctaUrl: '#', items: [] } }, { type: 'cta', props: { heading: 'Be first to know', buttonLabel: 'Notify me', buttonUrl: '#', items: [] } }] },
  { id: 'waitlist', label: 'Waitlist', title: 'Join the waitlist', blocks: [{ type: 'hero', props: { heading: 'Join the waitlist', sub: 'Early access for members.', ctaLabel: 'Sign up', ctaUrl: '#', items: [] } }] },
  { id: 'event', label: 'Event', title: 'Community event', blocks: [{ type: 'hero', props: { heading: 'Community event', sub: 'Saturday, 10:00.', ctaLabel: 'RSVP', ctaUrl: '#', items: [] } }, { type: 'gallery', props: { title: 'Recap', items: [{ label: 'Photo 1' }] } }] },
  { id: 'product', label: 'Product', title: 'Product page', blocks: [{ type: 'hero', props: { heading: 'Product page', sub: 'A clear value proposition.', ctaLabel: 'Buy now', ctaUrl: '#', items: [] } }, { type: 'pricing', props: { title: 'Pricing', items: [{ name: 'Standard', price: '$19', feature: 'All features' }] } }] }
];

/* ------------------------------------------------------------------ */
function renderBlocks(blocks, th, opts) {
  const o = opts || {};
  const style = 'font-family:' + (th.font || 'sans-serif') + ';color:' + th.ink + ';background:' + th.bg + ';max-width:1080px;margin:0 auto;padding:24px;';
  let html = '';
  for (const b of blocks) {
    const p = b.props || {};
    if (b.type === 'hero') {
      html += '<section style="' + style + 'text-align:center;padding-top:64px;padding-bottom:64px"><h1 style="font-size:40px;margin:0 0 12px;color:' + th.accent + '">' + esc(p.heading) + '</h1><p style="font-size:20px;margin:0 0 20px">' + esc(p.sub) + '</p>' + (p.ctaLabel ? '<a href="' + esc(p.ctaUrl || '#') + '" style="display:inline-block;background:' + th.accent + ';color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">' + esc(p.ctaLabel) + '</a>' : '') + '</section>';
    } else if (b.type === 'features') {
      html += '<section style="' + style + '"><h2 style="font-size:28px;color:' + th.accent + '">' + esc(p.title) + '</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:16px">' + (p.items || []).map((it) => '<div style="border:1px solid #e5e7eb;border-radius:10px;padding:16px"><h3 style="margin:0 0 6px;font-size:18px">' + esc(it.title) + '</h3><p style="margin:0">' + esc(it.text) + '</p></div>').join('') + '</div></section>';
    } else if (b.type === 'cta') {
      html += '<section style="' + style + 'text-align:center;padding:40px 0"><h2 style="font-size:30px;margin:0 0 16px">' + esc(p.heading) + '</h2>' + (p.buttonLabel ? '<a href="' + esc(p.buttonUrl || '#') + '" style="display:inline-block;background:' + th.accent + ';color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">' + esc(p.buttonLabel) + '</a>' : '') + '</section>';
    } else if (b.type === 'faq') {
      html += '<section style="' + style + '"><h2 style="font-size:28px;color:' + th.accent + '">' + esc(p.title) + '</h2>' + (p.items || []).map((it) => '<div style="border-bottom:1px solid #e5e7eb;padding:12px 0"><strong>' + esc(it.q) + '</strong><p style="margin:4px 0 0">' + esc(it.a) + '</p></div>').join('') + '</section>';
    } else if (b.type === 'testimonial') {
      html += '<section style="' + style + '"><h2 style="font-size:28px;color:' + th.accent + '">' + esc(p.title) + '</h2>' + (p.items || []).map((it) => '<blockquote style="border-left:4px solid ' + th.accent + ';margin:12px 0;padding:8px 16px">' + esc(it.quote) + '<footer style="margin-top:6px;font-size:14px;opacity:.7">' + esc(it.name) + ' — ' + esc(it.role) + '</footer></blockquote>').join('') + '</section>';
    } else if (b.type === 'pricing') {
      html += '<section style="' + style + '"><h2 style="font-size:28px;color:' + th.accent + '">' + esc(p.title) + '</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:16px">' + (p.items || []).map((it) => '<div style="border:1px solid #e5e7eb;border-radius:10px;padding:20px;text-align:center"><h3 style="margin:0 0 8px">' + esc(it.name) + '</h3><div style="font-size:30px;color:' + th.accent + '">' + esc(it.price) + '</div><p style="margin:8px 0 0">' + esc(it.feature) + '</p></div>').join('') + '</div></section>';
    } else if (b.type === 'gallery') {
      html += '<section style="' + style + '"><h2 style="font-size:28px;color:' + th.accent + '">' + esc(p.title) + '</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:16px">' + (p.items || []).map((it) => '<div style="border:1px solid #e5e7eb;border-radius:10px;height:120px;display:flex;align-items:center;justify-content:center;font-size:14px;opacity:.7">' + esc(it.label) + '</div>').join('') + '</div></section>';
    } else if (b.type === 'footer') {
      html += '<footer style="' + style + 'border-top:1px solid #e5e7eb;margin-top:24px;padding-top:20px"><div style="font-size:14px;opacity:.8">' + esc(p.tagline) + '</div><div style="margin-top:6px;font-size:13px;opacity:.6">' + esc(p.copyright) + '</div>' + (p.links || []).map((l) => '<a href="' + esc(l.url || '#') + '" style="margin-right:12px;color:' + th.accent + ';text-decoration:none">' + esc(l.label) + '</a>').join('') + '</footer>';
    }
  }
  if (o.badge) html += '<div style="position:fixed;right:12px;bottom:12px;font-size:11px;opacity:.5">LandingForge</div>';
  return html;
}

function buildPageHtml(page, title, opts) {
  const th = page.theme;
  const body = renderBlocks(page.blocks, th, opts);
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title || 'Landing page') + '</title></head><body style="margin:0">' + body + '</body></html>';
}

/* ------------------------------------------------------------------ */
/* Minimal ZIP (STORE) for the ZIP export (Pro).                        */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
  return t;
})();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function strToBytes(s) { return new TextEncoder().encode(s); }
function zipStore(files) {
  const chunks = []; const cd = []; let offset = 0;
  const DOS_DATE = ((44) << 9) | (1 << 5) | 1;
  for (const f of files) {
    const nameB = strToBytes(f.name); const data = f.data; const crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, 0, true); lh.setUint16(12, DOS_DATE, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, nameB.length, true); lh.setUint16(28, 0, true);
    chunks.push(new Uint8Array(lh.buffer), nameB, data);
    const cv = new DataView(new ArrayBuffer(46));
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true); cv.setUint16(14, DOS_DATE, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameB.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
    cd.push({ bytes: new Uint8Array(cv.buffer), nameB });
    offset += 30 + nameB.length + data.length;
  }
  const cdSize = cd.reduce((a, c) => a + 46 + c.nameB.length, 0);
  const cdChunks = []; for (const c of cd) cdChunks.push(c.bytes, c.nameB);
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true); eocd.setUint16(4, 0, true); eocd.setUint16(6, 0, true);
  eocd.setUint16(8, files.length, true); eocd.setUint16(10, files.length, true);
  eocd.setUint32(12, cdSize, true); eocd.setUint32(16, offset, true); eocd.setUint16(20, 0, true);
  const all = chunks.concat(cdChunks, [new Uint8Array(eocd.buffer)]);
  const total = all.reduce((a, c) => a + c.length, 0); const out = new Uint8Array(total);
  let p = 0; for (const c of all) { out.set(c, p); p += c.length; }
  return out;
}

/* ------------------------------------------------------------------ */
function makeLandingForge(ctx) {
  const cfg = (ctx.config && ctx.config.landingforge) || {};
  const api = {
    freeExportLimit: cfg.freeExportLimit || FREE_EXPORT_LIMIT,
    isPro: () => Boolean(ctx.pro && ctx.pro.isPro && ctx.pro.isPro()),
    themes: THEMES,
    brandKits: BRAND_KITS,
    blockTypes: BLOCK_TYPES,
    blockPacks: BLOCK_PACKS,
    monthKey, exportCount, recordExport,
    renderBlocks, buildPageHtml, zipStore,
    newBlock: (type) => {
      const t = BLOCK_TYPES.find((x) => x.id === type) || BLOCK_TYPES[0];
      return { id: uid(), type: t.id, props: t.props() };
    },
    async savePage(rec) {
      const now = Date.now();
      const clean = Object.assign({}, rec, { updatedAt: now });
      if (rec.id) return ctx.db.update('pages', rec.id, clean);
      clean.createdAt = now;
      return ctx.db.add('pages', clean);
    },
    async listPages() { return ctx.db.getAll('pages'); }
  };
  ctx.landingforge = api;
  return api;
}

/* ------------------------------------------------------------------ */
let state = { page: null, sel: 0, mobile: false };
function renderEditor(el) {
  const api = el.__api;
  el.innerHTML =
    '<section class="panel">' +
      '<div class="row between"><div><h2>Landing Builder</h2>' +
      '<p class="muted small">Pick self-built blocks, edit their text, colours, spacing, and links, preview at desktop and mobile widths, and export a static HTML page or a ZIP. Everything stays on your device.</p></div>' +
      '<button class="ghost" data-x="new">New</button></div>' +
      '<label><span>Page title</span><input data-x="title" placeholder="e.g. Product launch" /></label>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap">' +
        '<label class="inline"><span style="margin:0 6px 0 0">Theme</span><select data-x="theme"></select></label>' +
        '<label class="inline"><span style="margin:0 6px 0 0">Brand kit</span><select data-x="brand"></select></label>' +
        '<label class="inline"><input data-x="mobile" type="checkbox" /> Mobile preview</label>' +
      '</div>' +
      '<div class="chips" style="margin-top:10px" data-x="blocks"></div>' +
      '<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">' +
        '<button class="primary" data-x="export">Export HTML</button>' +
        '<button class="ghost" data-x="zip">Export ZIP (Pro)</button>' +
        '<button class="ghost" data-x="save">Save page</button>' +
        '<button class="ghost" data-x="load">Load pages</button>' +
      '</div>' +
      '<p class="muted small" data-x="status"></p>' +
    '</section>' +
    '<div class="grid2">' +
      '<section class="panel"><div class="row between"><h3 style="margin:0">Blocks</h3><button class="ghost" data-x="add">Add block</button></div><div data-x="list"></div></section>' +
      '<section class="panel"><h3>Preview <span class="muted small" data-x="pmeta"></span></h3><div data-x="preview" style="border:1px solid var(--line,#e5e7eb);border-radius:8px;overflow:auto;max-height:75vh"></div></section>' +
    '</div>';

  const q = (x) => el.querySelector('[data-x="' + x + '"]');
  const status = q('status');
  function setStatus(t) { status.textContent = t || ''; }
  function page() { return state.page; }
  function draw() {
    const box = q('preview');
    if (!page()) { box.innerHTML = '<p class="muted small" style="padding:12px">Add a block to start.</p>'; q('pmeta').textContent = ''; return; }
    box.style.maxWidth = state.mobile ? '390px' : '100%';
    box.innerHTML = '<div style="' + (state.mobile ? 'width:100%' : '') + '">' + api.renderBlocks(page().blocks, page().theme, {}) + '</div>';
    q('pmeta').textContent = state.mobile ? 'mobile' : 'desktop';
  }
  function renderList() {
    const box = q('list');
    if (!page()) { box.innerHTML = '<p class="muted small">No blocks yet.</p>'; return; }
    box.innerHTML = page().blocks.map((b, i) =>
      '<div class="item" style="padding:8px;border:1px solid var(--line,#e5e7eb);border-radius:8px;margin-bottom:6px">' +
      '<div class="row between"><span class="small">' + (i + 1) + '. ' + esc((api.blockTypes.find((t) => t.id === b.type) || {}).label || b.type) + '</span>' +
      '<span class="row" style="gap:4px"><button class="btn-inline" data-b="up" data-i="' + i + '">↑</button>' +
      '<button class="btn-inline" data-b="down" data-i="' + i + '">↓</button>' +
      '<button class="btn-inline danger" data-b="del" data-i="' + i + '">×</button></span></div>' +
      '<div data-b="edit" data-i="' + i + '" style="margin-top:6px">' + blockEditor(b) + '</div>' +
      '</div>').join('');
    box.querySelectorAll('[data-b]').forEach((n) => {
      const i = Number(n.dataset.i);
      const act = n.dataset.b;
      if (act === 'up' || act === 'down' || act === 'del') {
        n.addEventListener('click', () => {
          const arr = page().blocks;
          if (act === 'del') { arr.splice(i, 1); if (state.sel >= arr.length) state.sel = Math.max(0, arr.length - 1); }
          else { const j = act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= arr.length) return; const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; }
          renderList(); draw();
        });
      } else if (act === 'edit') {
        n.addEventListener('input', () => { draw(); });
      }
    });
  }
  function blockEditor(b) {
    const p = b.props || {};
    let html = '';
    if (b.type === 'hero' || b.type === 'cta') {
      html += field('heading', 'Heading', p.heading) + field('sub', 'Subhead', p.sub);
      if (b.type === 'hero') html += field('ctaLabel', 'Button', p.ctaLabel) + field('ctaUrl', 'Button URL', p.ctaUrl);
      else html += field('buttonLabel', 'Button', p.buttonLabel) + field('buttonUrl', 'Button URL', p.buttonUrl);
    } else if (b.type === 'features' || b.type === 'faq' || b.type === 'testimonial' || b.type === 'gallery') {
      html += field('title', 'Title', p.title);
      html += '<div style="margin-top:6px">' + (p.items || []).map((it, j) => {
        const key = b.type === 'features' ? 'title/text' : b.type === 'faq' ? 'q/a' : b.type === 'testimonial' ? 'quote/name' : 'label';
        const parts = key.split('/');
        return '<div style="border:1px solid #e5e7eb;border-radius:6px;padding:6px;margin-top:4px">' +
          parts.map((k) => '<input data-pk="' + k + '" data-pi="' + j + '" value="' + esc(it[k]) + '" placeholder="' + k + '" style="width:100%;margin-top:2px" />').join('') +
          '<button class="btn-inline danger" data-ri="' + j + '">Remove</button></div>';
      }).join('') + '</div>' +
      '<button class="btn-inline" data-ai="1">+ item</button>';
    } else if (b.type === 'pricing') {
      html += field('title', 'Title', p.title);
      html += '<div style="margin-top:6px">' + (p.items || []).map((it, j) =>
        '<div style="border:1px solid #e5e7eb;border-radius:6px;padding:6px;margin-top:4px">' +
        '<input data-pk="name" data-pi="' + j + '" value="' + esc(it.name) + '" placeholder="name" style="width:100%;margin-top:2px" />' +
        '<input data-pk="price" data-pi="' + j + '" value="' + esc(it.price) + '" placeholder="price" style="width:100%;margin-top:2px" />' +
        '<input data-pk="feature" data-pi="' + j + '" value="' + esc(it.feature) + '" placeholder="feature" style="width:100%;margin-top:2px" />' +
        '<button class="btn-inline danger" data-ri="' + j + '">Remove</button></div>').join('') + '</div>' +
        '<button class="btn-inline" data-ai="1">+ item</button>';
    } else if (b.type === 'footer') {
      html += field('tagline', 'Tagline', p.tagline) + field('copyright', 'Copyright', p.copyright);
    }
    return '<div class="small">' + html + '</div>';
  }
  function field(k, label, v) {
    return '<label style="display:block;margin-top:4px"><span style="font-size:12px;opacity:.7">' + label + '</span><input data-pk="' + k + '" value="' + esc(v) + '" style="width:100%" /></label>';
  }

  q('theme').innerHTML = api.themes.map((t) => '<option value="' + t.id + '">' + esc(t.label) + '</option>').join('');
  q('theme').addEventListener('change', () => { if (page()) { page().theme = Object.assign({}, api.themes.find((t) => t.id === q('theme').value) || THEMES[0]); draw(); } });
  q('brand').innerHTML = api.brandKits.map((k) => '<option value="' + k.id + '">' + esc(k.label) + ' (Pro)</option>').join('');
  q('brand').addEventListener('change', () => {
    if (!api.isPro()) { setStatus('Brand kits are a Pro feature. Upgrade in the Pro tab.'); return; }
    if (page()) { const k = api.brandKits.find((x) => x.id === q('brand').value); if (k) { page().theme = Object.assign({}, k.theme); draw(); setStatus('Brand kit "' + k.label + '" applied.'); } }
  });
  q('mobile').addEventListener('change', () => { state.mobile = q('mobile').checked; draw(); });

  /* Block type chips. */
  q('blocks').innerHTML = api.blockTypes.map((t) => '<button class="chip" data-bt="' + t.id + '">' + esc(t.label) + '</button>').join('');
  q('blocks').querySelectorAll('[data-bt]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!page()) pageInit();
      page().blocks.push(api.newBlock(b.dataset.bt));
      renderList(); draw();
      setStatus('Added "' + (api.blockTypes.find((t) => t.id === b.dataset.bt) || {}).label + '" block.');
    });
  });

  q('add').addEventListener('click', () => {
    if (!page()) pageInit();
    page().blocks.push(api.newBlock('hero'));
    renderList(); draw();
  });

  function pageInit() {
    state.page = { title: q('title').value.trim() || 'Landing page', theme: Object.assign({}, THEMES[0]), blocks: [] };
  }

  q('export').addEventListener('click', () => {
    if (!page()) { setStatus('Add a block first.'); return; }
    const free = !api.isPro();
    if (free && api.exportCount() >= api.freeExportLimit) {
      setStatus('Free tier: up to ' + api.freeExportLimit + ' page exports per month. Upgrade to Pro for unlimited exports and no badge.');
      return;
    }
    const html = api.buildPageHtml(page(), q('title').value, { badge: free });
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (q('title').value || 'page').replace(/[^a-z0-9]+/gi, '-').slice(0, 40) + '.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    api.recordExport();
    setStatus('Exported HTML (' + Math.round(blob.size / 1024) + ' KB).' + (free ? ' ' + (api.freeExportLimit - api.exportCount()) + ' free export' + (api.freeExportLimit - api.exportCount() === 1 ? '' : 's') + ' left this month.' : ''));
  });

  q('zip').addEventListener('click', () => {
    if (!page()) { setStatus('Add a block first.'); return; }
    if (!api.isPro()) { setStatus('ZIP export is a Pro feature. Upgrade in the Pro tab.'); return; }
    const name = (q('title').value || 'page').replace(/[^a-z0-9]+/gi, '-').slice(0, 40) || 'page';
    const html = api.buildPageHtml(page(), q('title').value, {});
    const bytes = api.zipStore([{ name: name + '.html', data: new TextEncoder().encode(html) }]);
    const blob = new Blob([bytes], { type: 'application/zip' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setStatus('Exported ZIP (' + Math.round(blob.size / 1024) + ' KB).');
  });

  q('save').addEventListener('click', async () => {
    if (!page() || !page().blocks.length) { setStatus('Add a block first.'); return; }
    const name = (q('title').value || 'page').slice(0, 40);
    await api.savePage({ id: null, name, page: JSON.parse(JSON.stringify(page())), ts: Date.now() });
    setStatus('Saved "' + name + '" to local storage.');
  });
  q('load').addEventListener('click', async () => {
    const list = await api.listPages();
    if (!list.length) { setStatus('No saved pages yet.'); return; }
    const last = list[list.length - 1];
    state.page = JSON.parse(JSON.stringify(last.page));
    q('title').value = state.page.title || '';
    renderList(); draw();
    setStatus('Loaded "' + (last.name || 'page') + '".');
  });
  q('new').addEventListener('click', () => {
    state.page = null; q('title').value = '';
    renderList(); draw(); setStatus('New page.');
  });

  /* Delegate property edits from block editors. */
  q('list').addEventListener('input', (e) => {
    const n = e.target;
    if (!n.dataset || !n.dataset.pk) return;
    if (!page()) return;
    const btn = n.closest('.item');
    if (!btn) return;
    const i = Array.prototype.indexOf.call(btn.parentElement.children, btn);
    if (i < 0 || !page().blocks[i]) return;
    const props = page().blocks[i].props;
    if (n.dataset.pk) {
      if (n.dataset.pi != null) {
        const it = props.items && props.items[n.dataset.pi];
        if (it) it[n.dataset.pk] = n.value;
      } else {
        props[n.dataset.pk] = n.value;
      }
    }
    draw();
  });
  q('list').addEventListener('click', (e) => {
    const n = e.target;
    if (!n.dataset) return;
    if (!page()) return;
    const btn = n.closest('.item');
    if (!btn) return;
    const i = Array.prototype.indexOf.call(btn.parentElement.children, btn);
    if (i < 0 || !page().blocks[i]) return;
    const props = page().blocks[i].props;
    if (n.dataset.ri != null && props.items) {
      props.items.splice(n.dataset.ri, 1);
      renderList(); draw();
    } else if (n.dataset.ai) {
      const b = page().blocks[i];
      const key = b.type === 'features' ? { title: 'Item', text: 'Text' } : b.type === 'faq' ? { q: 'Question', a: 'Answer' } : b.type === 'testimonial' ? { quote: 'Quote', name: 'Name', role: 'Role' } : b.type === 'gallery' ? { label: 'Label' } : { name: 'Tier', price: '$0', feature: 'Feature' };
      (props.items = props.items || []).push(key);
      renderList(); draw();
    }
  });

  renderList(); draw();
  setStatus('Free tier: up to ' + api.freeExportLimit + ' page exports per month (with a corner badge). Pro: unlimited exports, no badge, brand kits, block packs, and a GitHub Pages guide.');
}
