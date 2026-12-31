import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '../api/_lib/seedData.js';

const PALETTES = {
  'fresh-fruits': ['#fef2f2', '#16a34a', '#ef4444'],
  'fresh-vegetables': ['#ecfdf5', '#15803d', '#22c55e'],
  'dairy-and-eggs': ['#eff6ff', '#0284c7', '#f59e0b'],
  'bakery-and-bread': ['#fef3c7', '#b45309', '#f59e0b'],
  'pantry-staples': ['#f5f5f4', '#65a30d', '#ca8a04'],
  beverages: ['#fff7ed', '#ea580c', '#16a34a'],
};

function getProductArtwork(slug) {
  switch (slug) {
    case 'fresh-organic-apples':
      return `
        <circle cx="520" cy="360" r="135" fill="#dc2626"/>
        <circle cx="485" cy="320" r="38" fill="#fca5a5" opacity="0.45"/>
        <path d="M520 225 C525 190 555 180 570 195 C555 215 535 225 520 225Z" fill="#16a34a"/>
        <circle cx="690" cy="395" r="120" fill="#ef4444"/>
        <circle cx="660" cy="360" r="32" fill="#fecaca" opacity="0.45"/>
        <path d="M690 275 C695 245 720 235 735 248 C720 268 705 275 690 275Z" fill="#15803d"/>`;
    case 'fairtrade-ripe-bananas':
      return `
        <path d="M400 450 Q560 520 770 280 Q800 330 760 400 Q590 560 390 480 Z" fill="#facc15" stroke="#ca8a04" stroke-width="6"/>
        <path d="M440 400 Q590 455 785 240 Q810 285 770 350 Q610 495 430 430 Z" fill="#fde047" stroke="#ca8a04" stroke-width="6"/>
        <rect x="765" y="220" width="28" height="36" rx="8" fill="#78350f"/>`;
    case 'sweet-strawberries-punnet':
      return `
        <path d="M500 260 C420 260 410 380 500 490 C590 380 580 260 500 260 Z" fill="#e11d48"/>
        <path d="M475 260 L500 220 L525 260 L550 245 L515 275 L485 275 L450 245 Z" fill="#16a34a"/>
        <path d="M690 280 C620 280 610 390 690 485 C770 390 760 280 690 280 Z" fill="#f43f5e"/>
        <path d="M665 280 L690 245 L715 280 L735 268 L705 292 L675 292 L645 268 Z" fill="#15803d"/>
        <circle cx="480" cy="340" r="5" fill="#fef08a"/><circle cx="520" cy="360" r="5" fill="#fef08a"/>
        <circle cx="500" cy="410" r="5" fill="#fef08a"/><circle cx="675" cy="360" r="5" fill="#fef08a"/>
        <circle cx="710" cy="385" r="5" fill="#fef08a"/>`;
    case 'baby-spinach-leaves':
      return `
        <ellipse cx="520" cy="370" rx="95" ry="145" transform="rotate(-22 520 370)" fill="#16a34a"/>
        <ellipse cx="670" cy="365" rx="95" ry="145" transform="rotate(20 670 365)" fill="#22c55e"/>
        <ellipse cx="595" cy="335" rx="90" ry="140" fill="#15803d"/>
        <path d="M595 220 L595 510" stroke="#bbf7d0" stroke-width="6" stroke-linecap="round"/>`;
    case 'vine-ripened-tomatoes':
      return `
        <path d="M430 240 Q600 210 770 250" stroke="#15803d" stroke-width="12" fill="none" stroke-linecap="round"/>
        <circle cx="490" cy="380" r="110" fill="#dc2626"/>
        <circle cx="690" cy="390" r="105" fill="#ef4444"/>
        <circle cx="460" cy="345" r="28" fill="#fca5a5" opacity="0.45"/>
        <circle cx="660" cy="355" r="25" fill="#fecaca" opacity="0.45"/>`;
    case 'organic-whole-milk':
      return `
        <rect x="490" y="210" width="220" height="320" rx="28" fill="#ffffff" stroke="#0284c7" stroke-width="8"/>
        <rect x="530" y="160" width="140" height="55" rx="12" fill="#0284c7"/>
        <rect x="515" y="310" width="170" height="120" rx="16" fill="#e0f2fe"/>
        <text x="600" y="382" font-family="Arial, sans-serif" font-size="38" font-weight="bold" fill="#0369a1" text-anchor="middle">MILK</text>`;
    case 'free-range-large-eggs':
      return `
        <rect x="400" y="290" width="400" height="210" rx="30" fill="#d6d3d1" stroke="#a8a29e" stroke-width="6"/>
        <ellipse cx="490" cy="355" rx="48" ry="62" fill="#fed7aa" stroke="#ea580c" stroke-width="4"/>
        <ellipse cx="600" cy="355" rx="48" ry="62" fill="#fdba74" stroke="#ea580c" stroke-width="4"/>
        <ellipse cx="710" cy="355" rx="48" ry="62" fill="#fed7aa" stroke="#ea580c" stroke-width="4"/>`;
    case 'greek-style-natural-yoghurt':
      return `
        <path d="M450 280 L750 280 L710 490 L490 490 Z" fill="#ffffff" stroke="#0284c7" stroke-width="8"/>
        <rect x="435" y="245" width="330" height="45" rx="16" fill="#0ea5e9"/>
        <text x="600" y="400" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="#0369a1" text-anchor="middle">DAHI</text>`;
    case 'artisan-sourdough-loaf':
      return `
        <ellipse cx="600" cy="380" rx="210" ry="125" fill="#d97706" stroke="#92400e" stroke-width="8"/>
        <path d="M490 330 Q540 370 500 420 M595 310 Q640 365 600 430 M690 330 Q720 370 695 415" stroke="#fef3c7" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    case 'all-butter-croissants':
      return `
        <path d="M420 420 Q600 220 780 420 Q690 465 600 435 Q510 465 420 420 Z" fill="#f59e0b" stroke="#b45309" stroke-width="8"/>
        <path d="M520 325 L540 435 M600 300 L600 435 M680 325 L660 435" stroke="#b45309" stroke-width="6"/>`;
    case 'extra-virgin-olive-oil':
      return `
        <rect x="530" y="220" width="140" height="300" rx="24" fill="#65a30d" stroke="#365314" stroke-width="8"/>
        <rect x="570" y="150" width="60" height="75" rx="8" fill="#ca8a04"/>
        <rect x="550" y="300" width="100" height="120" rx="12" fill="#fefce8"/>
        <circle cx="600" cy="360" r="24" fill="#84cc16"/>`;
    case 'aged-basmati-rice':
      return `
        <rect x="460" y="210" width="280" height="300" rx="28" fill="#fef3c7" stroke="#b45309" stroke-width="8"/>
        <rect x="495" y="260" width="210" height="120" rx="16" fill="#16a34a"/>
        <text x="600" y="332" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#ffffff" text-anchor="middle">BASMATI</text>`;
    case 'cold-pressed-orange-juice':
      return `
        <rect x="490" y="220" width="220" height="290" rx="20" fill="#fb923c" stroke="#c2410c" stroke-width="8"/>
        <polygon points="490,220 600,150 710,220" fill="#fdba74" stroke="#c2410c" stroke-width="8"/>
        <circle cx="600" cy="365" r="58" fill="#fff7ed"/>
        <circle cx="600" cy="365" r="38" fill="#f97316"/>`;
    case 'single-origin-arabica-coffee':
      return `
        <rect x="470" y="200" width="260" height="310" rx="24" fill="#451a03" stroke="#290f02" stroke-width="8"/>
        <rect x="505" y="265" width="190" height="130" rx="16" fill="#fef3c7"/>
        <ellipse cx="600" cy="330" rx="34" ry="22" fill="#78350f"/>
        <path d="M575 330 Q600 318 625 330" stroke="#fef3c7" stroke-width="4" fill="none"/>`;
    default:
      return `<circle cx="600" cy="360" r="140" fill="#16a34a" opacity="0.25"/>`;
  }
}

function makeProductSvg(title, categorySlug, slug, width = 1200, height = 900) {
  const [bg, primary] = PALETTES[categorySlug] || ['#f0fdf4', '#16a34a'];
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const artwork = getProductArtwork(slug);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#ffffff"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    ${artwork}
    <rect x="${width * 0.12}" y="${height * 0.72}" width="${width * 0.76}" height="${height * 0.18}" rx="22" fill="#ffffff" stroke="${primary}" stroke-width="4" opacity="0.96"/>
    <text x="${width * 0.5}" y="${height * 0.805}" font-family="Arial, sans-serif" font-size="${Math.round(width * 0.038)}" font-weight="bold" fill="#0f172a" text-anchor="middle">${safeTitle}</text>
    <text x="${width * 0.5}" y="${height * 0.86}" font-family="Arial, sans-serif" font-size="${Math.round(width * 0.022)}" fill="${primary}" text-anchor="middle">DailyBasket Fresh Selection</text>
  </svg>`;
}

function makeCategorySvg(title, slug) {
  const [bg, primary] = PALETTES[slug] || ['#f0fdf4', '#16a34a'];
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const iconMap = {
    'fresh-fruits': '<circle cx="400" cy="340" r="145" fill="#ef4444"/><path d="M400 195 C415 150 465 140 485 165 C460 195 425 205 400 195Z" fill="#16a34a"/>',
    'fresh-vegetables': '<ellipse cx="400" cy="350" rx="130" ry="175" fill="#16a34a"/><path d="M400 200 L400 500" stroke="#bbf7d0" stroke-width="10"/>',
    'dairy-and-eggs': '<rect x="300" y="200" width="200" height="290" rx="26" fill="#ffffff" stroke="#0284c7" stroke-width="12"/><rect x="340" y="150" width="120" height="50" rx="10" fill="#0284c7"/>',
    'bakery-and-bread': '<ellipse cx="400" cy="360" rx="190" ry="120" fill="#d97706" stroke="#92400e" stroke-width="10"/>',
    'pantry-staples': '<rect x="280" y="190" width="240" height="290" rx="24" fill="#fef3c7" stroke="#65a30d" stroke-width="12"/>',
    beverages: '<rect x="300" y="210" width="200" height="270" rx="24" fill="#fb923c" stroke="#c2410c" stroke-width="12"/>',
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <rect width="800" height="800" fill="${bg}"/>
    ${iconMap[slug] || ''}
    <rect x="80" y="560" width="640" height="140" rx="24" fill="#ffffff" stroke="${primary}" stroke-width="4"/>
    <text x="400" y="645" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#0f172a" text-anchor="middle">${safeTitle}</text>
  </svg>`;
}

function makeHeroSvg(width = 1600, height = 1100) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#14532d"/>
        <stop offset="100%" stop-color="#22c55e"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#hg)"/>
    <circle cx="1220" cy="300" r="240" fill="#bbf7d0" opacity="0.22"/>
    <circle cx="420" cy="780" r="280" fill="#dcfce7" opacity="0.16"/>
    <rect x="180" y="180" width="1240" height="740" rx="48" fill="#ffffff" opacity="0.96"/>
    <circle cx="440" cy="400" r="90" fill="#ef4444"/>
    <ellipse cx="640" cy="390" rx="75" ry="105" fill="#16a34a"/>
    <ellipse cx="860" cy="410" rx="110" ry="70" fill="#d97706"/>
    <rect x="1050" y="290" width="120" height="185" rx="18" fill="#0284c7"/>
    <text x="800" y="610" font-family="Arial, sans-serif" font-size="76" font-weight="bold" fill="#14532d" text-anchor="middle">DailyBasket</text>
    <text x="800" y="690" font-family="Arial, sans-serif" font-size="40" fill="#334155" text-anchor="middle">Fresh Groceries &amp; Daily Essentials</text>
    <rect x="520" y="750" width="560" height="84" rx="42" fill="#16a34a"/>
    <text x="800" y="804" font-family="Arial, sans-serif" font-size="34" font-weight="bold" fill="#ffffff" text-anchor="middle">Free Delivery Over ₹499</text>
  </svg>`;
}

async function main() {
  const pubDir = path.resolve(process.cwd(), 'public', 'images');
  fs.mkdirSync(path.join(pubDir, 'products'), { recursive: true });
  fs.mkdirSync(path.join(pubDir, 'categories'), { recursive: true });

  await sharp(Buffer.from(makeHeroSvg()))
    .png({ compressionLevel: 6 })
    .toFile(path.join(pubDir, 'hero-banner.png'));

  for (const cat of SEED_CATEGORIES) {
    const svg = makeCategorySvg(cat.name, cat.slug);
    await sharp(Buffer.from(svg))
      .png({ compressionLevel: 6 })
      .toFile(path.join(pubDir, 'categories', `${cat.slug}.png`));
  }

  for (const prod of SEED_PRODUCTS) {
    const svg = makeProductSvg(prod.name, prod.categorySlug, prod.slug, 1200, 900);
    await sharp(Buffer.from(svg))
      .png({ compressionLevel: 6 })
      .toFile(path.join(pubDir, 'products', `${prod.slug}.png`));
  }

  console.log('Generated illustrated product, category, and hero PNG images in public/images/.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
