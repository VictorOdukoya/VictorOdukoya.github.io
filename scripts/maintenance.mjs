import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, readdir, rm } from 'node:fs/promises';

const [action, site] = process.argv.slice(2);
assert(['build', 'check'].includes(action) && ['corporate', 'product'].includes(site));
const output = new URL(site === 'corporate' ? '../dist/' : '../dist-pair-journey/', import.meta.url);
const source = new URL('../maintenance/', import.meta.url);
const assets = { 'index.html': 'index.html', '404.html': 'index.html', '_worker.js': '_worker.js' };
if (action === 'build') {
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  for (const [name, original] of Object.entries(assets)) {
    await copyFile(new URL(original, source), new URL(name, output));
  }
}
assert.deepEqual((await readdir(output)).sort(), Object.keys(assets).sort());
for (const [name, original] of Object.entries(assets)) {
  assert.deepEqual(await readFile(new URL(name, output)), await readFile(new URL(original, source)));
}
console.log(site + ' maintenance output verified');
