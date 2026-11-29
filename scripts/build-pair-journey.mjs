import { cp, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('dist-pair-journey/', root);
const temporary = await mkdtemp(fileURLToPath(new URL('.pair-journey-build-', root)));
try {
  await cp(new URL('sites/pair-journey/', root), temporary, { recursive: true });
  await mkdir(temporary + '/deck');
  await cp(new URL('public/apps/pair-journey/deck/', root), temporary + '/deck', { recursive: true });
  await rm(output, { recursive: true, force: true });
  await rename(temporary, output);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
