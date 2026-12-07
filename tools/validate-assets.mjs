import { readFileSync, existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
const root = resolve('public/assets');
const manifest = JSON.parse(readFileSync(resolve(root, 'manifest.json'), 'utf8'));
for (const asset of manifest.assets) {
  const path = resolve(root, asset.path);
  if (!path.startsWith(root + sep) || !existsSync(path) || !asset.source || !asset.license || !asset.author) throw new Error(`Invalid asset: ${asset.path}`);
}
console.log(`Validated ${manifest.assets.length} manifest entries; pixel dimensions and alpha checks pending.`);
