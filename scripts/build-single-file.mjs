// Builds one self-contained HTML (JS, CSS and brand images inlined) from dist/.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname } from 'node:path';
const dist = 'dist';
let html = readFileSync(join(dist, 'index.html'), 'utf8');
const mime = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const dataUri = (p) => `data:${mime[extname(p)]};base64,${readFileSync(join(dist, p)).toString('base64')}`;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const images = walk(join(dist, 'brand')).map((f) => f.slice(dist.length + 1).replace(/\\/g, '/'));
const inlineImages = (s) => images.reduce((acc, p) => acc.split(`./${p}`).join(dataUri(p)), s);

html = html.replace(/<link rel="stylesheet"[^>]*href="\.?\/?(assets\/[^"]+\.css)"[^>]*>/g, (_, p) => `<style>${inlineImages(readFileSync(join(dist, p), 'utf8'))}</style>`);
html = html.replace(/<script type="module" crossorigin src="\.?\/?(assets\/[^"]+\.js)"><\/script>/g, (_, p) => {
  const js = inlineImages(readFileSync(join(dist, p), 'utf8')).replace(/<\/script/g, '<\\/script');
  return `<script type="module">${js}</script>`;
});
html = html.replace(/<link rel="manifest"[^>]*>/, '');
// Files referenced by runtime-built paths (stories) go into a lookup the app reads via asset().
const runtime = ['stories', 'places', 'lessons'].filter((d) => existsSync(join(dist, d))).flatMap((d) => walk(join(dist, d))).map((f) => f.slice(dist.length + 1).replace(/\\/g, '/'));
// Embed smaller copies of story/place images (PWA keeps full size); falls back to originals without Python/Pillow.
const small = 'dist-small';
let smallOk = false;
try { rmSync(small, { recursive: true, force: true }); execFileSync('python3', ['scripts/shrink-images.py', dist, small], { stdio: 'inherit' }); smallOk = true; } catch { console.warn('shrink skipped: embedding full-size images'); }
const smallUri = (p) => (smallOk && existsSync(join(small, p)) ? `data:${mime[extname(p)]};base64,${readFileSync(join(small, p)).toString('base64')}` : dataUri(p));
const map = Object.fromEntries(runtime.map((p) => [`./${p}`, smallUri(p)]));
html = html.replace('<head>', `<head><script>window.__EM_ASSETS__=${JSON.stringify(map)}</script>`);
html = html.replace(/href="\.\/(icon-192\.png|apple-touch-icon\.png)"/g, (_, p) => `href="${dataUri(p)}"`);
const out = 'elite-moms-ana-wa-tifli.html';
writeFileSync(out, html);
console.log(`${out}: ${(html.length / 1024 / 1024).toFixed(2)} MB, ${images.length} brand images + ${runtime.length} story/place images inlined`);
