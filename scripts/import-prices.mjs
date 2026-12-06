// Prices from the Kidzapp sheet → src/content/imported/prices.json
// Only places that exist in the app AND the sheet (matched by image URL). A 0 price = not listed (not "free").
// Usage: node scripts/import-prices.mjs path/to/kidzapp_clean_data.csv
import { readFileSync, writeFileSync } from 'node:fs';

function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}

const src = process.argv[2];
if (!src) { console.error('usage: node scripts/import-prices.mjs <csv>'); process.exit(1); }
const rows = parseCsv(readFileSync(src, 'utf8').replace(/^﻿/, ''));
const { places } = JSON.parse(readFileSync('src/content/imported/places.json', 'utf8'));
const byImage = new Map(rows.filter((r) => r.image_url).map((r) => [r.image_url, r]));

const prices = {};
let listed = 0;
for (const p of places) {
  const r = byImage.get(p.image?.path);
  if (!r) continue;
  const from = Math.round(Number(r.starting_final_price) || 0);
  const was = Math.round(Number(r.starting_original_price) || 0);
  if (from > 0) listed++;
  prices[p.id] = { from: from > 0 ? from : null, ...(was > from && from > 0 ? { was } : {}), offer: r.has_offer === 'True', url: r.activity_url || undefined };
}
writeFileSync('src/content/imported/prices.json', JSON.stringify({ source: 'Kidzapp', currency: 'EGP', prices }, null, 0) + '\n');
console.log(`sheet rows ${rows.length} • app places ${places.length} • matched ${Object.keys(prices).length} • with a price ${listed}`);
