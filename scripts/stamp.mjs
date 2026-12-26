// Adds a short fingerprint of each file to its link in the page, as in site.css?v=1a2b3c4d. Browsers keep files for
// days, and a new fingerprint makes them fetch the new file with the new page. Run after changing anything in site/assets/.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stampLinks } from './fingerprint.mjs';

const site = fileURLToPath(new URL('../site', import.meta.url));
const page = `${site}/index.html`;
writeFileSync(page, stampLinks(readFileSync(page, 'utf8'), site));
console.log('Links in site/index.html are up to date.');
