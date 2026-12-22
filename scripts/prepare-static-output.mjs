import { writeFileSync } from 'node:fs';

writeFileSync(new URL('../dist/.nojekyll', import.meta.url), '');

import { prepareContactWorker } from './prepare-contact-worker.mjs';
prepareContactWorker(new URL('../dist/', import.meta.url));
