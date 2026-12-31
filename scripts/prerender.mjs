import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_STORES } from '../api/_lib/seedData.js';

const SITE_URL = (process.env.SITE_URL || 'https://dailybasket.vercel.app').replace(/\/+$/, '');

function buildRouteMeta(route) {
  if (route === '/') {
    return {
      title: 'DailyBasket – Your Neighbourhood Supermarket',
      description:
        'Shop fresh organic produce, dairy, artisan bakery, and pantry essentials online at DailyBasket with fast neighbourhood delivery.',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'DailyBasket',
          url: SITE_URL,
          logo: `${SITE_URL}/favicon.svg`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'DailyBasket',
          url: SITE_URL,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}/shop?search={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'GroceryStore',
          name: 'DailyBasket – Indiranagar 100ft Road',
          url: SITE_URL,
          telephone: '+91 80 4123 8910',
          address: {
            '@type': 'PostalAddress',
            streetAddress: '42, 100 Feet Road, Indiranagar',
            addressLocality: 'Bengaluru',
            postalCode: '560038',
            addressCountry: 'IN',
          },
        },
      ],
    };
  }

  if (route === '/shop') {
    return {
      title: 'Shop All Groceries | DailyBasket',
      description:
        'Browse fresh fruits, vegetables, dairy, bakery, pantry staples, and beverages at DailyBasket.',
    };
  }

  if (route === '/stores') {
    return {
      title: 'Our Stores – Neighbourhood Supermarket Locations | DailyBasket',
      description:
        'Find your nearest DailyBasket neighbourhood supermarket branch, opening hours, address, and contact number.',
      jsonLd: SEED_STORES.map((s) => ({
        '@context': 'https://schema.org',
        '@type': 'GroceryStore',
        name: s.name,
        telephone: s.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: s.address,
          addressCountry: 'IN',
        },
      })),
    };
  }

  if (route === '/about') {
    return {
      title: 'About Us – DailyBasket',
      description:
        'Learn about DailyBasket, our commitment to fresh local produce, fair prices, and serving neighbourhood families.',
    };
  }

  if (route === '/contact') {
    return {
      title: 'Contact Us – DailyBasket',
      description:
        'Get in touch with DailyBasket customer support for order enquiries, store feedback, or local partnerships.',
    };
  }

  if (route.startsWith('/category/')) {
    const slug = route.replace('/category/', '');
    const cat = SEED_CATEGORIES.find((c) => c.slug === slug);
    return {
      title: `${cat ? cat.name : slug} – Shop Groceries | DailyBasket`,
      description: cat?.description || 'Browse fresh groceries by category at DailyBasket.',
    };
  }

  if (route.startsWith('/products/')) {
    const slug = route.replace('/products/', '');
    const prod = SEED_PRODUCTS.find((p) => p.slug === slug);
    if (prod) {
      const price = prod.discountPrice || prod.price;
      return {
        title: `${prod.name} – Buy Online | DailyBasket`,
        description: prod.description,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: prod.name,
            description: prod.description,
            image: prod.images.map((img) => `${SITE_URL}${img}`),
            offers: {
              '@type': 'Offer',
              url: `${SITE_URL}/products/${prod.slug}`,
              priceCurrency: 'INR',
              price: price.toFixed(2),
              availability: prod.isAvailable
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/shop` },
              {
                '@type': 'ListItem',
                position: 3,
                name: prod.name,
                item: `${SITE_URL}/products/${prod.slug}`,
              },
            ],
          },
        ],
      };
    }
  }

  return {
    title: 'DailyBasket – Your Neighbourhood Supermarket',
    description: 'Fresh neighbourhood groceries delivered to your door.',
  };
}

function injectHeadTags(html, route, meta) {
  const canonical = `${SITE_URL}${route}`;
  const jsonLdTags = (meta.jsonLd || [])
    .map((obj) => `<script type="application/ld+json" data-seo-jsonld="true">${JSON.stringify(obj)}</script>`)
    .join('\n    ');

  const headAdditions = `
    <link rel="canonical" href="${canonical}" />
    <meta property="og:title" content="${meta.title.replace(/"/g, '&quot;')}" />
    <meta property="og:description" content="${meta.description.replace(/"/g, '&quot;')}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:type" content="website" />
    ${jsonLdTags}`;

  let result = html.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);
  result = result.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${meta.description.replace(/"/g, '&quot;')}" />`
  );
  result = result.replace('</head>', `${headAdditions}\n  </head>`);
  return result;
}

async function runPrerender() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const ssrDir = path.resolve(process.cwd(), '.ssr-tmp');
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(templatePath, 'utf8');
  const routes = [
    '/',
    '/shop',
    '/stores',
    '/about',
    '/contact',
    ...SEED_CATEGORIES.map((c) => `/category/${c.slug}`),
    ...SEED_PRODUCTS.map((p) => `/products/${p.slug}`),
  ];

  await build({
    logLevel: 'silent',
    build: {
      ssr: 'src/entry-server.jsx',
      outDir: ssrDir,
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
    },
  });

  try {
    const ssrEntry = path.join(ssrDir, 'entry-server.js');
    const { render } = await import(pathToFileURL(ssrEntry).href);

    for (const route of routes) {
      const appHtml = render(route);
      const meta = buildRouteMeta(route);
      let pageHtml = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
      pageHtml = injectHeadTags(pageHtml, route, meta);

      const outPath =
        route === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.slice(1), 'index.html');

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, pageHtml, 'utf8');
    }

    console.log(`Prerendered ${routes.length} public routes successfully.`);
  } finally {
    fs.rmSync(ssrDir, { recursive: true, force: true });
  }
}

runPrerender().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
