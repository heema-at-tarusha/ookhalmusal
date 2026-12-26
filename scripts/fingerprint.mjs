// Shared by stamp.mjs, which writes the fingerprints, and check.mjs, which checks them (specs/004-release-checks, R12).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const stampLinks = (html, site) =>
  html.replace(/((?:src|href)=")(assets\/[^"?#]+)(?:\?v=[^"]*)?"/g, (link, start, path) => {
    const file = join(site, path);
    if (!existsSync(file)) return link;
    return `${start}${path}?v=${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)}"`;
  });
