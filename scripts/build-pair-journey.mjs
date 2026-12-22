import { build } from 'astro';
import { prepareContactWorker } from './prepare-contact-worker.mjs';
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

prepareContactWorker(output);
