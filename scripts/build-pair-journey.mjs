import { cp, mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { home } from './pair-journey-home.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('dist-pair-journey/', root);
const temporary = await mkdtemp(
  fileURLToPath(new URL('.pair-journey-build-', root)),
);
try {
  await cp(new URL('sites/pair-journey/', root), temporary, {
    recursive: true,
  });
  await mkdir(temporary + '/en');
  await writeFile(temporary + '/index.html', home('de'));
  await writeFile(temporary + '/en/index.html', home('en'));
  for (const file of ['deck.js', 'languages.json']) {
    await cp(
      new URL('public/apps/pair-journey/deck/' + file, root),
      temporary + '/deck/' + file,
    );
  }
  await rm(output, { recursive: true, force: true });
  await rename(temporary, output);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
