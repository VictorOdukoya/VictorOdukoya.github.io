import { copyFileSync, writeFileSync } from 'node:fs';

// Advanced mode is supported by Pages' Git deployment and Direct Upload.
// Only the two API routes invoke Functions; ordinary site assets remain static.
export function prepareContactWorker(output) {
  copyFileSync(new URL('../src/lib/contact/worker.mjs', import.meta.url), new URL('_worker.js', output));
  writeFileSync(new URL('_routes.json', output), JSON.stringify({
    version: 1, include: ['/api/contact', '/api/contact-config'], exclude: [],
  }));
}
