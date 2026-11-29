import { build } from 'astro';
import { cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('dist-pair-journey/', root);
await build({
  root: fileURLToPath(new URL('sites/pair-journey/', root)),
  configFile: false,
  site: 'https://pairjourney.com',
  outDir: fileURLToPath(output),
  trailingSlash: 'always',
});
await mkdir(new URL('deck/', output), { recursive: true });
for (const file of ['deck.js', 'languages.json']) {
  await cp(new URL('public/apps/pair-journey/deck/' + file, root), new URL('deck/' + file, output));
}
await cp(new URL('public/app-ads.txt', root), new URL('app-ads.txt', output));
await cp(new URL('sites/pair-journey/public/.well-known/', root), new URL('.well-known/', output), { recursive: true });
