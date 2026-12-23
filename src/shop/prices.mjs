// node src/shop/prices.mjs → reads today's price and stock of every variant from the live store into live.json
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile), here = new URL('.', import.meta.url);
const ids = ['124', ...JSON.parse(fs.readFileSync(new URL('products.json', here))).products.flatMap(p => p.variants.map(v => v.id))];
const items = {}, failed = [], left = [...new Set(ids)];
const read = async id => {
  const { stdout: html } = await run('curl', ['-sSfL', '-m', '50', `https://www.lamaisondoree.com/index.php?route=product/product&product_id=${id}`], { maxBuffer: 2e7 });
  const price = html.match(/class="price-original"[^<]*<label>([\d,.]+)/)?.[1], stock = html.match(/class="(?:outofstock|instock)">\s*([^<]+)/)?.[1].trim();
  if (!price || !stock) throw new Error('no price or stock');
  items[id] = { price: Math.round(price.replace(/,/g, '') * 100), stock };
};
await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) { const id = left.shift(); await read(id).catch(() => read(id)).catch(e => failed.push(`${id}: ${e.message}`)); } }));
fs.writeFileSync(new URL('live.json', here), JSON.stringify({ date: new Date().toISOString().slice(0, 10), items }, null, 1) + '\n');
console.log(Object.keys(items).length, 'read', failed.length ? 'failed: ' + failed.join('; ').slice(0, 1500) : '');
