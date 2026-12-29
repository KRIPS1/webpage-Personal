// Renders 1200x630 social images with headless Chrome: `node _src/og.mjs`
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const SRC = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SRC, '..');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const pages = JSON.parse(readFileSync(join(SRC, '.pages.json'), 'utf8'));
const seen = new Map();
for (const p of pages) if (!seen.has(p.og)) seen.set(p.og, p.og === 'default' ? 'Sales, growth and business consulting for founders' : p.h1);

const font = join(ROOT, 'assets/fonts/fraunces-latin.woff2');
const photo = join(ROOT, 'assets/img/aswin-kr-800.jpg');
const tmp = join(tmpdir(), 'og-' + process.pid);
mkdirSync(tmp, { recursive: true });
mkdirSync(join(ROOT, 'assets/og'), { recursive: true });
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

for (const [key, title] of seen) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${font}) format("woff2");font-weight:400 650}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#f4efe4;color:#16211c;font-family:system-ui,-apple-system,sans-serif;display:flex;overflow:hidden}
.l{flex:1;padding:64px 56px 56px 72px;display:flex;flex-direction:column;justify-content:space-between;border-left:18px solid #9e3d1b}
.k{font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#9e3d1b;font-weight:700}
h1{font-family:F,Georgia,serif;font-weight:500;font-size:${title.length > 70 ? 50 : 60}px;line-height:1.1;letter-spacing:-.01em}
.n{font-family:F,Georgia,serif;font-size:34px;font-weight:600}
.r{font-size:22px;color:#47524c;margin-top:4px}
.p{width:380px;height:630px;object-fit:cover}
</style></head><body><div class="l"><div class="k">UAE · GCC · Kerala</div><h1>${esc(title)}</h1><div><div class="n">Aswin K. R.</div><div class="r">Sales, growth &amp; business consultant · aswin.live</div></div></div><img class="p" src="file://${photo}"></body></html>`;
  const f = join(tmp, key + '.html');
  writeFileSync(f, html);
  const png = join(tmp, key + '.png');
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--screenshot=${png}`, '--window-size=1200,630', 'file://' + f], { stdio: 'ignore' });
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '78', png, '--out', join(ROOT, 'assets/og', key + '.jpg')], { stdio: 'ignore' });
  console.log('og', key);
}
rmSync(tmp, { recursive: true, force: true });
