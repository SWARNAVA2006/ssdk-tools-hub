// SSDK Tools Hub build script. Copies site/ to dist/ and adds the tools saved
// from the admin panel (content/tools/*.json). Needs only Node.js, no packages.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'dist');
const CONTENT = path.join(ROOT, 'content', 'tools');

const read = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function fail(file, why) {
  console.error('\nBUILD STOPPED\nFile : content/tools/' + file + '\nWhy  : ' + why + '\n');
  process.exit(1);
}
// replace() that stops the build if the expected text is missing, so a page is never silently left unchanged
function swap(text, find, make, what) {
  const found = typeof find === 'string' ? text.includes(find) : find.test(text);
  if (!found) throw new Error('Template changed, could not find: ' + what);
  return text.replace(find, make);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

const dataText = read('assets/js/tools-data.js');
const start = dataText.indexOf('{');
const end = dataText.lastIndexOf('}');
const DATA = JSON.parse(dataText.slice(start, end + 1));
const dataTail = dataText.slice(end + 1);
const CATS = new Map(DATA.cats.map((c) => [c[0], { dir: c[1], icon: c[2] }]));
const originalCount = DATA.tools.length;

/* ---------- read and check the added tools ---------- */
const files = fs.existsSync(CONTENT) ? fs.readdirSync(CONTENT).filter((f) => f.endsWith('.json')).sort() : [];
const added = [];
const hidden = [];
const slugs = new Set();

for (const file of files) {
  let t;
  try { t = JSON.parse(fs.readFileSync(path.join(CONTENT, file), 'utf8')); }
  catch (e) { fail(file, 'This is not valid JSON. ' + e.message); }
  if (t.hidden === true) { hidden.push(file); continue; }

  for (const [key, label] of [['title', 'Tool name'], ['icon', 'Icon'], ['description', 'Short description'], ['category', 'Category'], ['html', 'Tool HTML']]) {
    if (typeof t[key] !== 'string' || !t[key].trim()) fail(file, '"' + label + '" is empty.');
  }
  t.title = t.title.trim();
  t.icon = t.icon.trim();
  t.description = t.description.trim();
  if (!CATS.has(t.category)) fail(file, 'Unknown category "' + t.category + '".');
  t.slug = slugify(file.slice(0, -5));
  if (!t.slug) fail(file, 'The file name needs English letters or numbers.');
  if (fs.existsSync(path.join(SRC, 'tools', t.slug + '.html')) || slugs.has(t.slug)) {
    fail(file, 'A tool page named "' + t.slug + '" already exists. Rename this file.');
  }
  slugs.add(t.slug);
  if (DATA.tools.some((x) => x[0].toLowerCase() === t.title.toLowerCase())) fail(file, 'Another tool already has the name "' + t.title + '".');
  if (/<\s*(!doctype|html|head|body)[\s>]/i.test(t.html)) fail(file, 'Tool HTML must be only the inside part. Remove <!DOCTYPE>, <html>, <head> and <body>.');
  if (/<\s*script[\s>]/i.test(t.html)) fail(file, 'Put JavaScript in the "Tool JavaScript" box, not inside Tool HTML.');
  t.css = String(t.css || '');
  t.js = String(t.js || '');
  if (/<\/?\s*(style|script)[\s>]/i.test(t.css)) fail(file, 'Tool CSS must contain only CSS, without <style> tags.');
  if (/^\s*<\s*script/i.test(t.js)) fail(file, 'Tool JavaScript must not include <script> tags.');
  try { new Function(t.js); }               // checks the syntax only; the code is not run
  catch (e) { fail(file, 'Tool JavaScript has a syntax error: ' + e.message); }
  added.push(t);
}

/* ---------- add to the search data ---------- */
for (const t of added) DATA.tools.push([t.title, 'tools/' + t.slug + '.html', t.icon, t.category]);
if (added.length) write('assets/js/tools-data.js', dataText.slice(0, start) + JSON.stringify(DATA) + dataTail);

/* ---------- category pages ---------- */
function card(t, hue, prefix) {
  return '<a class="tool" style="--h:' + hue + '" data-name="' + esc(t.title.toLowerCase()) + '" href="' + prefix + t.slug + '.html">' +
    '<i class="tile" aria-hidden="true">' + esc(t.icon) + '</i><span><strong>' + esc(t.title) + '</strong><small>' + esc(t.description) + '</small></span></a>';
}
const style = new Map(); // category name -> colours taken from its category page

for (const [name, c] of CATS) {
  const file = c.dir + '/index.html';
  let page = read(file);
  const hue = (page.match(/<main><div style="--h:(#[0-9a-fA-F]{6})/) || [])[1];
  const body = (page.match(/<body[^>]*>/) || [])[0];
  if (!hue || !body) throw new Error('Template changed, could not read colours from ' + file);
  style.set(name, { hue, body });

  const mine = added.filter((t) => t.category === name);
  if (!mine.length) continue;
  const total = DATA.tools.filter((x) => x[3] === name).length;
  page = swap(page, /<span class="count">\d+ tools?<\/span>/, '<span class="count">' + total + ' tools</span>', 'tool count in ' + file);

  if (page.includes('class="layout has-sub"')) {
    for (const t of mine) {
      const sub = String(t.subcategory || '').trim() || 'More Tools';
      const heading = new RegExp('<section class="sub" id="([^"]+)"><div class="sub-head"><h2>([^<]*)</h2><span class="count">(\\d+)</span></div><div class="tool-grid">', 'g');
      const hit = [...page.matchAll(heading)].find((m) => unesc(m[2]).toLowerCase() === sub.toLowerCase());
      if (hit) {
        const [whole, id, title, n] = hit;
        page = page.replace(whole, () => whole.replace('<span class="count">' + n + '</span>', '<span class="count">' + (+n + 1) + '</span>') + card(t, hue, '../tools/'));
        page = swap(page, new RegExp('(<a href="#' + id + '"><span>[^<]*</span><b>)\\d+(</b></a>)'), (m, a, b) => a + (+n + 1) + b, 'side menu entry ' + title);
      } else {
        let id = slugify(sub) || 'more-tools';
        while (page.includes('id="' + id + '"')) id += '-2';
        page = swap(page, '</nav>', () => '<a href="#' + id + '"><span>' + esc(sub) + '</span><b>1</b></a></nav>', 'side menu in ' + file);
        page = swap(page, /<\/section><\/div><\/div><\/div>/, () => '</section><section class="sub" id="' + id + '"><div class="sub-head"><h2>' + esc(sub) +
          '</h2><span class="count">1</span></div><div class="tool-grid">' + card(t, hue, '../tools/') + '</div></section></div></div></div>', 'end of sections in ' + file);
      }
    }
  } else {
    const cards = mine.map((t) => card(t, hue, '../tools/')).join('');
    page = swap(page, '</a></div></div><h2>Other categories</h2>', () => '</a>' + cards + '</div></div><h2>Other categories</h2>', 'tool list in ' + file);
  }
  write(file, page);
}

/* ---------- tool pages ---------- */
function related(t) {
  const catPage = read(CATS.get(t.category).dir + '/index.html');
  const cards = catPage.match(/<a class="tool" [\s\S]*?<\/a>/g) || [];
  return cards.filter((a) => !a.includes('href="../tools/' + t.slug + '.html"')).slice(0, 4).join('');
}
const SITE = ((read('sitemap.xml').match(/<loc>(https?:\/\/[^<]+?\/)<\/loc>/)) || [])[1];
if (!SITE) throw new Error('Could not read the site address from sitemap.xml');
const sample = read('tools/uuid.html');
const headLinks = (sample.match(/<link rel="icon"[\s\S]*?theme\.js"><\/script>/) || [])[0];
if (!headLinks) throw new Error('Template changed, could not read the head of tools/uuid.html');
const MEDICAL = new Set(['Medical & Laboratory Tools', 'Health Calculators']);

for (const t of added) {
  const { hue, body } = style.get(t.category);
  const cat = CATS.get(t.category);
  const steps = String(t.howto || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const note = MEDICAL.has(t.category)
    ? '<p class="warn-note">For education only. This is not a diagnosis or medical advice. Talk to a doctor about your results.</p>' : '';
  const info = (steps.length ? '<div class="info"><h2>How to use</h2><ol>' + steps.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ol></div>' : '');
  const rel = related(t);
  const html = '<!DOCTYPE html>\n<html lang="en" data-theme="dark"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<title>' + esc(t.title) + ' - Free Online | SSDK Tools Hub</title><meta name="description" content="' + esc(t.description) + '">' +
    '<link rel="canonical" href="' + SITE + 'tools/' + t.slug + '">\n' + headLinks +
    (t.css.trim() ? '<style>\n' + t.css + '\n</style>' : '') + '</head>\n' + body +
    '<main><div style="--h:' + hue + '"><p class="crumb"><a href="../index.html">Home</a> › <a href="../' + cat.dir + '/index.html">' + esc(t.category) + '</a></p>' +
    '<div class="cat-hero" data-icon="' + esc(t.icon) + '"><span class="kicker">' + esc(t.category) + '</span><div class="cat-title"><i class="tile" aria-hidden="true">' + esc(t.icon) + '</i><h1>' + esc(t.title) + '</h1></div><p>' + esc(t.description) + '</p></div>' +
    note + '<div class="box">\n' + t.html + '\n<p id="msg" role="status"></p><div id="out" aria-live="polite"></div></div>' + info +
    (rel ? '<h2>Related tools</h2><div class="tool-grid">' + rel + '</div>' : '') + '</div></main>\n' +
    '<script src="../assets/js/tools-data.js"></script><script src="../assets/js/ssdk-header.js"></script><script src="../assets/js/ssdk-footer.js"></script><script src="../assets/js/tool-kit.js"></script>' +
    (t.js.trim() ? '<script>\n' + t.js.replace(/<\/script/gi, '<\\/script') + '\n</script>' : '') + '</body></html>\n';
  // <p id="msg"> and <div id="out"> are added by the template unless the tool HTML already has them
  let finalHtml = html;
  if (/\bid\s*=\s*["']msg["']/.test(t.html)) finalHtml = finalHtml.replace('\n<p id="msg" role="status"></p>', '\n');
  if (/\bid\s*=\s*["']out["']/.test(t.html)) finalHtml = finalHtml.replace('<div id="out" aria-live="polite"></div></div>' + info, () => '</div>' + info);
  write('tools/' + t.slug + '.html', finalHtml);
}

/* ---------- home page ---------- */
if (added.length) {
  let home = read('index.html');
  for (const name of new Set(added.map((t) => t.category))) {
    const total = DATA.tools.filter((x) => x[3] === name).length;
    const re = new RegExp('(href="' + CATS.get(name).dir + '/index\\.html"><span class="cat-top"><i class="tile" aria-hidden="true">[^<]*</i><span class="count">)\\d+ tools?(</span>)');
    home = swap(home, re, (m, a, b) => a + total + ' tools' + b, 'home category card ' + name);
  }
  const chosen = added.filter((t) => t.show_home === true);
  if (chosen.length) {
    const re = /(<h2>Popular tools<\/h2>(?:<p class="sec-sub">[^<]*<\/p>)?<div class="tool-grid">)([\s\S]*?)(<\/div>(?:<h2>Share with friends<\/h2>[\s\S]*?<\/div>)?(?:<h2>Why SSDK Tools Hub\?<\/h2><div class="why-grid">[\s\S]*?<\/div>)?<h2>Browse categories<\/h2>)/;
    home = swap(home, re, (m, open, list, close) => {
      const cards = list.match(/<a class="tool" [\s\S]*?<\/a>/g) || [];
      const order = (t) => (Number.isFinite(Number(t.home_order)) && Number(t.home_order) >= 1 ? Math.floor(Number(t.home_order)) : Infinity);
      // numbered tools go to that position (1 = first); tools without a number go to the end
      for (const t of [...chosen].sort((a, b) => order(a) - order(b) || a.title.localeCompare(b.title))) {
        cards.splice(Math.min(order(t) - 1, cards.length), 0, card(t, style.get(t.category).hue, 'tools/'));
      }
      return open + cards.join('') + close;
    }, 'Popular tools on the home page');
  }
  write('index.html', home);

  const urls = added.map((t) => '<url><loc>' + SITE + 'tools/' + t.slug + '</loc></url>').join('\n');
  write('sitemap.xml', swap(read('sitemap.xml'), '</urlset>', () => urls + '\n</urlset>', 'end of sitemap'));
  const about = read('pages/about.html');
  write('pages/about.html', about.replace(originalCount + ' tool pages', DATA.tools.length + ' tool pages'));
}

/* ---------- stop old CSS and JavaScript being reused after an update ---------- */
const hash = require('crypto').createHash('sha256');
for (const dir of ['assets/js', 'assets/css']) {
  for (const f of fs.readdirSync(path.join(OUT, dir)).sort()) hash.update(f).update(read(dir + '/' + f));
}
const VERSION = hash.digest('hex').slice(0, 10);
(function stampPages(dir) {
  for (const e of fs.readdirSync(path.join(OUT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'assets') stampPages(rel); }
    else if (e.name.endsWith('.html')) {
      write(rel, read(rel).replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")((?:\.\.\/)*|\/)(assets\/(?:js|css)\/[\w.-]+\.(?:js|css))(")/g, '$1$2$3?v=' + VERSION + '$4'));
    }
  }
})('.');

/* ---------- SEO: Open Graph + schema on every page ---------- */
(function seoPass(dir) {
  for (const e of fs.readdirSync(path.join(OUT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'assets') seoPass(rel); continue; }
    if (!e.name.endsWith('.html')) continue;
    let html = read(rel);
    if (!html.includes('rel="apple-touch-icon"')) {
      const fav = '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="192x192" href="/assets/images/icon-192.png"><link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">';
      html = html.replace('</head>', fav + '</head>'); write(rel, html);
    }
    if (html.includes('property="og:')) continue;
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'SSDK Tools Hub';
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || 'Free online tools that run in your browser. No login, no upload.';
    const relUrl = rel.split(path.sep).join('/');
    const url = 'https://ssdk-tools-hub.pages.dev/' + relUrl.replace(/index\.html$/, '');
    const schema = relUrl.startsWith('tools/')
      ? { '@context': 'https://schema.org', '@type': 'WebApplication', name: title.replace(/\s*[-|].*$/, ''), url: url, description: desc, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } }
      : { '@context': 'https://schema.org', '@type': 'WebSite', name: 'SSDK Tools Hub', url: url, description: desc };
    const seo = '<meta property="og:type" content="website"><meta property="og:site_name" content="SSDK Tools Hub">' +
      '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">' +
      '<meta property="og:url" content="' + url + '"><meta property="og:image" content="https://ssdk-tools-hub.pages.dev/assets/images/logo.png">' +
      '<meta name="twitter:card" content="summary"><meta name="twitter:title" content="' + esc(title) + '">' +
      '<meta name="twitter:description" content="' + esc(desc) + '">' +
      '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '<\/script>';
    write(rel, html.replace('</head>', seo + '</head>'));
  }
})('.');

console.log('Built dist/ : ' + originalCount + ' old tools + ' + added.length + ' added = ' + DATA.tools.length + ' total' +
  (hidden.length ? ' (' + hidden.length + ' hidden: ' + hidden.join(', ') + ')' : ''));
