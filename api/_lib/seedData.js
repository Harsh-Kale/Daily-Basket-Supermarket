import bcrypt from 'bcryptjs';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { Store } from './models/Store.js';
import { User } from './models/User.js';

export const SEED_CATEGORIES = [
  {
    name: 'Fresh Fruits',
    slug: 'fresh-fruits',
    description: 'Crisp Shimla apples, ripe Robusta bananas, Mahabaleshwar strawberries, and seasonal fruits.',
    image: '/images/categories/fresh-fruits.png',
  },
  {
    name: 'Fresh Vegetables',
    slug: 'fresh-vegetables',
    description: 'Farm-fresh palak, desi tomatoes, potatoes, onions, and daily sabzi essentials.',
    image: '/images/categories/fresh-vegetables.png',
  },
  {
    name: 'Dairy & Eggs',
    slug: 'dairy-and-eggs',
    description: 'Fresh toned & full cream milk, farm eggs, paneer, butter, and creamy dahi.',
    image: '/images/categories/dairy-and-eggs.png',
  },
  {
    name: 'Bakery & Bread',
    slug: 'bakery-and-bread',
    description: 'Daily baked sourdough, whole wheat brown bread, croissants, and pav.',
    image: '/images/categories/bakery-and-bread.png',
  },
  {
    name: 'Pantry Staples',
    slug: 'pantry-staples',
    description: 'Aged basmati rice, cold-pressed oils, pulses, atta, and whole spices.',
    image: '/images/categories/pantry-staples.png',
  },
  {
    name: 'Beverages',
    slug: 'beverages',
    description: 'Cold-pressed juices, Assam tea, Coorg filter coffee, and refreshing drinks.',
    image: '/images/categories/beverages.png',
  },
];

export const SEED_PRODUCTS = [
  {
    name: 'Fresh Shimla Apples',
    slug: 'fresh-organic-apples',
    description:
      'Crisp, sweet, and juicy Shimla apples harvested from Himalayan orchards. Ideal for snacking, tiffin boxes, and fruit salads.',
    categorySlug: 'fresh-fruits',
    price: 180,
    discountPrice: 149,
    images: ['/images/products/fresh-organic-apples.png'],
    stock: 48,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    unit: '1 kg pack',
    soldCount: 142,
  },
  {
    name: 'Robusta Ripe Bananas',
    slug: 'fairtrade-ripe-bananas',
    description:
      'Naturally sweet Robusta bananas packed with potassium and energy for your morning smoothies and breakfast.',
    categorySlug: 'fresh-fruits',
    price: 60,
    discountPrice: null,
    images: ['/images/products/fairtrade-ripe-bananas.png'],
    stock: 75,
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    unit: '6 pcs pack',
    soldCount: 210,
  },
  {
    name: 'Mahabaleshwar Strawberries',
    slug: 'sweet-strawberries-punnet',
    description:
      'Hand-picked ruby red strawberries bursting with sweetness. Wash and enjoy fresh or with desserts.',
    categorySlug: 'fresh-fruits',
    price: 150,
    discountPrice: 120,
    images: ['/images/products/sweet-strawberries-punnet.png'],
    stock: 30,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: false,
    unit: '250g punnet',
    soldCount: 95,
  },
  {
    name: 'Fresh Palak (Baby Spinach)',
    slug: 'baby-spinach-leaves',
    description:
      'Tender, triple-washed baby spinach leaves ready for palak paneer, dal palak, salads, and smoothies.',
    categorySlug: 'fresh-vegetables',
    price: 40,
    discountPrice: null,
    images: ['/images/products/baby-spinach-leaves.png'],
    stock: 40,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    unit: '250g bunch',
    soldCount: 118,
  },
  {
    name: 'Desi Vine Tomatoes',
    slug: 'vine-ripened-tomatoes',
    description:
      'Fresh, tangy-sweet desi tomatoes ideal for curries, chutneys, salads, and everyday Indian cooking.',
    categorySlug: 'fresh-vegetables',
    price: 48,
    discountPrice: 36,
    images: ['/images/products/vine-ripened-tomatoes.png'],
    stock: 55,
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    unit: '500g pack',
    soldCount: 134,
  },
  {
    name: 'Fresh Full Cream Milk',
    slug: 'organic-whole-milk',
    description:
      'Rich, creamy pasteurised full cream milk from local dairy farms, great for chai, coffee, and homemade dahi.',
    categorySlug: 'dairy-and-eggs',
    price: 68,
    discountPrice: null,
    images: ['/images/products/organic-whole-milk.png'],
    stock: 64,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    unit: '1 Litre',
    soldCount: 245,
  },
  {
    name: 'Farm Fresh Brown Eggs',
    slug: 'free-range-large-eggs',
    description:
      'Twelve protein-rich brown eggs from free-range hens, hygienically packed for everyday breakfast.',
    categorySlug: 'dairy-and-eggs',
    price: 120,
    discountPrice: 99,
    images: ['/images/products/free-range-large-eggs.png'],
    stock: 52,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    unit: '12 pcs pack',
    soldCount: 190,
  },
  {
    name: 'Thick Creamy Natural Dahi',
    slug: 'greek-style-natural-yoghurt',
    description:
      'Thick, velvety probiotic curd with no added sugar, perfect with parathas, biryani, or raita.',
    categorySlug: 'dairy-and-eggs',
    price: 75,
    discountPrice: null,
    images: ['/images/products/greek-style-natural-yoghurt.png'],
    stock: 36,
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    unit: '400g tub',
    soldCount: 74,
  },
  {
    name: 'Whole Wheat Sourdough Loaf',
    slug: 'artisan-sourdough-loaf',
    description:
      'Slow-fermented stone-baked whole wheat sourdough with a crisp golden crust and soft crumb.',
    categorySlug: 'bakery-and-bread',
    price: 120,
    discountPrice: 95,
    images: ['/images/products/artisan-sourdough-loaf.png'],
    stock: 25,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    unit: '400g loaf',
    soldCount: 162,
  },
  {
    name: 'All-Butter Croissants',
    slug: 'all-butter-croissants',
    description:
      'Flaky, golden croissants baked fresh each morning with pure cultured butter.',
    categorySlug: 'bakery-and-bread',
    price: 140,
    discountPrice: null,
    images: ['/images/products/all-butter-croissants.png'],
    stock: 28,
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    unit: '4 pcs pack',
    soldCount: 88,
  },
  {
    name: 'Extra Virgin Olive Oil',
    slug: 'extra-virgin-olive-oil',
    description:
      'Cold-pressed Mediterranean extra virgin olive oil for healthy everyday cooking, roasting, and salads.',
    categorySlug: 'pantry-staples',
    price: 699,
    discountPrice: 549,
    images: ['/images/products/extra-virgin-olive-oil.png'],
    stock: 34,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: false,
    unit: '500ml bottle',
    soldCount: 67,
  },
  {
    name: 'Royal Aged Basmati Rice',
    slug: 'aged-basmati-rice',
    description:
      'Aromatic, extra-long-grain aged basmati rice that cooks into light, fluffy, separate grains for biryani and pulao.',
    categorySlug: 'pantry-staples',
    price: 260,
    discountPrice: null,
    images: ['/images/products/aged-basmati-rice.png'],
    stock: 60,
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    unit: '2 kg bag',
    soldCount: 129,
  },
  {
    name: 'Cold-Pressed Valencia Orange Juice',
    slug: 'cold-pressed-orange-juice',
    description:
      '100% pure squeezed orange juice with no added sugar or preservatives, packed with Vitamin C.',
    categorySlug: 'beverages',
    price: 130,
    discountPrice: 110,
    images: ['/images/products/cold-pressed-orange-juice.png'],
    stock: 42,
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    unit: '1 Litre',
    soldCount: 155,
  },
  {
    name: 'Coorg Roast Filter Coffee',
    slug: 'single-origin-arabica-coffee',
    description:
      'Medium-dark roast Coorg Arabica coffee powder with rich aroma and smooth chocolatey notes.',
    categorySlug: 'beverages',
    price: 240,
    discountPrice: null,
    images: ['/images/products/single-origin-arabica-coffee.png'],
    stock: 31,
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    unit: '250g pack',
    soldCount: 83,
  },
];

export const SEED_STORES = [
  {
    name: 'DailyBasket Indiranagar 100ft Road',
    address: '42, 100 Feet Road, Indiranagar, Bengaluru 560038',
    phone: '+91 80 4123 8910',
    openingHours: 'Mon–Sun: 7:00 AM – 10:30 PM',
    location: { lat: 12.9784, lng: 77.6408, neighbourhood: 'Indiranagar' },
  },
  {
    name: 'DailyBasket Koramangala 4th Block',
    address: '118, 80 Feet Road, Koramangala 4th Block, Bengaluru 560034',
    phone: '+91 80 4123 8922',
    openingHours: 'Mon–Sun: 7:00 AM – 11:00 PM',
    location: { lat: 12.9352, lng: 77.6245, neighbourhood: 'Koramangala' },
  },
  {
    name: 'DailyBasket Jayanagar 4th Block',
    address: '75, 11th Main Road, Jayanagar 4th Block, Bengaluru 560011',
    phone: '+91 80 4123 8935',
    openingHours: 'Mon–Sun: 7:30 AM – 10:00 PM',
    location: { lat: 12.925, lng: 77.5838, neighbourhood: 'Jayanagar' },
  },
];

export async function ensureSeeded() {
  if (globalThis.__dailybasketSeeded) return;
  if (globalThis.__dailybasketSeedPromise) {
    return globalThis.__dailybasketSeedPromise;
  }

  globalThis.__dailybasketSeedPromise = (async () => {
    const existingCategories = await Category.countDocuments();
    if (existingCategories === 0) {
      const insertedCats = await Category.insertMany(SEED_CATEGORIES, { ordered: false }).catch(
        () => Category.find()
      );
      const catMap = new Map(insertedCats.map((c) => [c.slug, c._id]));

      const existingProds = await Product.countDocuments();
      if (existingProds === 0) {
        const productsToInsert = SEED_PRODUCTS.map((p) => ({
          ...p,
          category: catMap.get(p.categorySlug),
        }));
        await Product.insertMany(productsToInsert, { ordered: false }).catch(() => {});
      }
    }

    const existingStores = await Store.countDocuments();
    if (existingStores === 0) {
      await Store.insertMany(SEED_STORES, { ordered: false }).catch(() => {});
    }

    const adminExists = await User.findOne({ email: 'admin@dailybasket.local' });
    if (!adminExists) {
      const adminHash = await bcrypt.hash('Admin@DailyBasket123', 10);
      await User.create({
        name: 'DailyBasket Manager',
        email: 'admin@dailybasket.local',
        phone: '+91 80 4123 8900',
        passwordHash: adminHash,
        role: 'admin',
        addresses: [
          {
            label: 'Head Office',
            street: '42, 100 Feet Road, Indiranagar',
            city: 'Bengaluru',
            postcode: '560038',
            isDefault: true,
          },
        ],
      }).catch(() => {});
    }

    globalThis.__dailybasketSeeded = true;
  })();

  try {
    await globalThis.__dailybasketSeedPromise;
  } finally {
    globalThis.__dailybasketSeedPromise = null;
  }
}
