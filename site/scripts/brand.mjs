// One icon everywhere (22 Dec 2026): the website uses the same icon file as the App Store app.
import fs from 'node:fs';
import path from 'node:path';
export default async function run(dist, media) {
  const put = async (name, to) => fs.writeFileSync(path.join(dist, to), await media(name));
  await put('icon-192.png', 'assets/icon-192.png'); await put('apple-touch-icon.png', 'apple-touch-icon.png');
  await put('app-icon-512.png', 'assets/logo.png'); await put('og.png', 'assets/og.png'); await put('favicon.svg', 'favicon.svg');
  const OLD = /<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8"[\s\S]*?<\/svg>/g;
  const IMG = '<img class="ha-icon" src="/assets/icon-192.png" alt="" width="32" height="32">';
  const all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
  let n = 0;
  for (const f of all(dist)) {
    const a = fs.readFileSync(f, 'utf8');
    let t = a.replace(OLD, IMG).replace('<link rel="icon" href="/favicon.svg" type="image/svg+xml">', '<link rel="icon" href="/assets/icon-192.png" type="image/png" sizes="192x192"><link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">').split('/assets/og.png').join('/assets/og.png?v=2');
    if (t !== a) { t = t.replace('</head>', '<style>.ha-icon{width:2rem;height:2rem;border-radius:22.5%;flex:none}.foot-brand .ha-icon{box-shadow:0 0 0 1px #4A4236}</style>\n</head>'); fs.writeFileSync(f, t); n++; }
    if (/<ellipse cx="16" cy="9\.5"/.test(t)) throw new Error('brand: old icon still in ' + f);
  }
  console.log(`brand: app icon on ${n} pages.`);
}
