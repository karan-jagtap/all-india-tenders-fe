import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_SITE_URL = 'https://all-india-tenders-fe.netlify.app';
const DEFAULT_BACKEND_URL = 'https://all-india-tenders-be.onrender.com';

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  process.exit(0);
}

const rawSiteUrl = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
const rawApiUrl = (process.env.VITE_API_URL || '').trim();
let derivedBackendUrl = (process.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');

if (!derivedBackendUrl && /^https?:\/\//i.test(rawApiUrl)) {
  try {
    derivedBackendUrl = new URL(rawApiUrl).origin;
  } catch {
    derivedBackendUrl = '';
  }
}

const targetSiteUrl = rawSiteUrl || DEFAULT_SITE_URL;
const targetBackendUrl = derivedBackendUrl || DEFAULT_BACKEND_URL;

if (targetSiteUrl === DEFAULT_SITE_URL && targetBackendUrl === DEFAULT_BACKEND_URL) {
  console.log('[SEO Domain Rewrite] Using default production URLs.');
  process.exit(0);
}

for (const fileName of ['index.html', 'robots.txt', 'sitemap.xml', '_redirects']) {
  const filePath = path.join(distDir, fileName);
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, 'utf8');
  if (targetSiteUrl !== DEFAULT_SITE_URL) {
    content = content.replaceAll(DEFAULT_SITE_URL, targetSiteUrl);
  }
  if (targetBackendUrl !== DEFAULT_BACKEND_URL) {
    content = content.replaceAll(DEFAULT_BACKEND_URL, targetBackendUrl);
  }
  fs.writeFileSync(filePath, content, 'utf8');
}

console.log(
  `[SEO Domain Rewrite] Applied site=${targetSiteUrl}, backend=${targetBackendUrl} to dist/`
);
