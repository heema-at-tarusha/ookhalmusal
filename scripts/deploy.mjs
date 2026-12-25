// Uploads site/ to the web host over encrypted FTP (specs/002-hosting-and-domain). Run by deploy.yml.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from 'basic-ftp';

const { FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, FTP_SERVER_DIR, FTP_PORT } = process.env;
const missing = Object.entries({ FTP_SERVER, FTP_USERNAME, FTP_PASSWORD }).filter(([, value]) => !value).map(([name]) => name);
if (missing.length) {
  console.error(`Not set: ${missing.join(', ')}`);
  process.exit(1);
}

const site = fileURLToPath(new URL('../site', import.meta.url));
const client = new Client(30_000);
try {
  // The host is reached by its IP address, which its certificate does not name, so the certificate is not checked.
  await client.access({
    host: FTP_SERVER,
    port: Number(FTP_PORT || 21),
    user: FTP_USERNAME,
    password: FTP_PASSWORD,
    secure: true,
    secureOptions: { rejectUnauthorized: false },
  });
  await client.ensureDir(FTP_SERVER_DIR || 'public_html/');
  const top = await client.pwd();
  await client.uploadFromDir(join(site, 'assets'), 'assets');
  await client.cd(top);
  // The page goes last, so that visitors never get a new page while its files are still missing.
  const files = readdirSync(site).filter((name) => name !== 'assets' && name !== 'index.html');
  for (const name of [...files, 'index.html']) await client.uploadFrom(join(site, name), name);
  console.log('Uploaded site/.');
} catch (error) {
  console.error(`Upload failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  client.close();
}
