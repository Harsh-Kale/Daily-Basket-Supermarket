import fs from 'node:fs';
import path from 'node:path';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '../api/_lib/seedData.js';

const SITE_URL = (process.env.SITE_URL || 'https://dailybasket.vercel.app').replace(/\/+$/, '');
const today = new Date().toISOString().split('T')[0];

const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/shop', priority: '0.9', changefreq: 'daily' },
  { path: '/stores', priority: '0.8', changefreq: 'weekly' },
  { path: '/about', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', priority: '0.6', changefreq: 'monthly' },
  ...SEED_CATEGORIES.map((c) => ({
    path: `/category/${c.slug}`,
    priority: '0.8',
    changefreq: 'weekly',
  })),
  ...SEED_PRODUCTS.map((p) => ({
    path: `/products/${p.slug}`,
    priority: '0.7',
    changefreq: 'weekly',
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticRoutes
  .map(
    (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const distDir = path.resolve(process.cwd(), 'dist');
const publicDir = path.resolve(process.cwd(), 'public');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8');
if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf8');
}
console.log(`Generated sitemap.xml with ${staticRoutes.length} URLs.`);
