import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Leaf, Truck, ShieldCheck, Clock, MapPin, Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_STORES } from '../data/catalogSnapshot';
import { apiRequest } from '../utils/api';

export function HomePage() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [featured, setFeatured] = useState(INITIAL_PRODUCTS.filter((p) => p.isFeatured).slice(0, 4));
  const [bestSellers, setBestSellers] = useState(
    INITIAL_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4)
  );
  const [offers, setOffers] = useState(
    INITIAL_PRODUCTS.filter((p) => p.discountPrice).slice(0, 4)
  );
  const [stores, setStores] = useState(INITIAL_STORES);
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest('/categories'),
      apiRequest('/products?featured=true&limit=4'),
      apiRequest('/products?bestSeller=true&limit=4'),
      apiRequest('/products?offers=true&limit=4'),
      apiRequest('/stores'),
    ])
      .then(([catRes, featRes, bestRes, offerRes, storeRes]) => {
        if (!active) return;
        if (catRes.categories?.length) setCategories(catRes.categories);
        if (featRes.products?.length) setFeatured(featRes.products);
        if (bestRes.products?.length) setBestSellers(bestRes.products);
        if (offerRes.products?.length) setOffers(offerRes.products);
        if (storeRes.stores?.length) setStores(storeRes.stores);
      })
      .catch(() => {
        // Keep initial snapshot if offline/prerendering
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'DailyBasket',
      url: 'https://dailybasket.vercel.app',
      logo: 'https://dailybasket.vercel.app/favicon.svg',
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-80-4123-8910',
        contactType: 'customer service',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'DailyBasket',
      url: 'https://dailybasket.vercel.app',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://dailybasket.vercel.app/shop?search={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'GroceryStore',
      name: 'DailyBasket – Indiranagar 100ft Road',
      url: 'https://dailybasket.vercel.app',
      telephone: '+91 80 4123 8910',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '42, 100 Feet Road, Indiranagar',
        addressLocality: 'Bengaluru',
        postalCode: '560038',
        addressCountry: 'IN',
      },
      openingHours: 'Mo-Su 07:00-22:30',
    },
  ];

  return (
    <>
      <SeoHead
        title="DailyBasket – Your Neighbourhood Supermarket"
        description="Shop fresh organic produce, dairy, artisan bakery, and pantry essentials online at DailyBasket with fast neighbourhood delivery."
        canonicalPath="/"
        jsonLd={jsonLd}
      />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-brand-100 text-xs font-semibold tracking-wide uppercase mb-4">
              Your Neighbourhood Supermarket
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-4">
              Fresh Groceries Delivered From Our Store to Your Door
            </h1>
            <p className="text-brand-50 text-base sm:text-lg mb-6 max-w-xl">
              Discover farm-fresh fruits, crisp vegetables, organic dairy, and daily baked bread at
              honest neighbourhood prices.
            </p>

            <form onSubmit={handleHeroSearch} className="flex max-w-lg mb-6" role="search">
              <label htmlFor="hero-search" className="sr-only">
                Search for groceries
              </label>
              <input
                id="hero-search"
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search organic apples, milk, sourdough..."
                className="flex-1 px-4 py-3 rounded-l-xl text-slate-900 bg-white border-0 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-r-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 inline-flex items-center gap-2"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-800 font-bold text-sm hover:bg-brand-50 transition-colors"
              >
                Shop All Groceries
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/stores"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-900/40 text-white border border-white/30 font-semibold text-sm hover:bg-brand-900/60 transition-colors"
              >
                Find a Store
              </Link>
            </div>
          </div>

          <div className="relative">
            <img
              src="/images/hero-banner.png"
              alt="Fresh vegetables, fruits, milk, and artisan bread in a DailyBasket grocery crate"
              width={640}
              height={440}
              className="w-full h-auto rounded-2xl shadow-2xl object-cover aspect-[16/11] bg-brand-900/30"
            />
          </div>
        </div>
      </section>

      {/* Grocery Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-600">Browse fresh aisles curated daily</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-brand-700 hover:underline">
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="group bg-white rounded-2xl border border-slate-200 p-4 text-center hover:border-brand-500 hover:shadow-md transition-all"
            >
              <div className="w-20 h-20 mx-auto mb-3 rounded-full overflow-hidden bg-brand-50">
                <img
                  src={cat.image}
                  alt={cat.name}
                  width={80}
                  height={80}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <h3 className="font-semibold text-sm text-slate-900 group-hover:text-brand-700">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
            <p className="text-sm text-slate-600">Hand-picked seasonal favourites</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-brand-700 hover:underline">
            Shop all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product._id || product.slug} product={product} />
          ))}
        </div>
      </section>

      {/* Special Offers */}
      <section className="bg-brand-50 border-y border-brand-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Weekly Special Offers</h2>
              <p className="text-sm text-slate-600">Great savings on everyday essentials</p>
            </div>
            <Link to="/shop?offers=true" className="text-sm font-semibold text-brand-700 hover:underline">
              All offers →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {offers.map((product) => (
              <ProductCard key={product._id || product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Best-Selling Essentials</h2>
            <p className="text-sm text-slate-600">Most loved by our local customers</p>
          </div>
          <Link to="/shop?sort=popular" className="text-sm font-semibold text-brand-700 hover:underline">
            Browse popular →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product._id || product.slug} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose DailyBasket */}
      <section className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">
            Why Shop With DailyBasket?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-cream-50 border border-slate-200">
              <Leaf className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
              <h3 className="font-bold text-slate-900 mb-1">Farm-Fresh Quality</h3>
              <p className="text-sm text-slate-600">
                Daily produce deliveries from trusted regional farms and local bakeries.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-cream-50 border border-slate-200">
              <Truck className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
              <h3 className="font-bold text-slate-900 mb-1">Same-Day Delivery</h3>
              <p className="text-sm text-slate-600">
                Free neighbourhood delivery on orders over ₹499, straight from your local branch.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-cream-50 border border-slate-200">
              <ShieldCheck className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
              <h3 className="font-bold text-slate-900 mb-1">Cash on Delivery</h3>
              <p className="text-sm text-slate-600">
                Pay conveniently at your doorstep when your groceries arrive fresh.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-cream-50 border border-slate-200">
              <Clock className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
              <h3 className="font-bold text-slate-900 mb-1">Open Every Day</h3>
              <p className="text-sm text-slate-600">
                Extended morning-to-evening hours across all three neighbourhood branches.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Neighbourhood Stores Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Our Neighbourhood Stores</h2>
            <p className="text-sm text-slate-600">Visit us in person or order online</p>
          </div>
          <Link to="/stores" className="text-sm font-semibold text-brand-700 hover:underline">
            All store details →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stores.map((store) => (
            <div
              key={store._id || store.name}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 text-brand-700 font-bold text-base mb-2">
                <MapPin className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3>{store.name}</h3>
              </div>
              <p className="text-sm text-slate-600 mb-2">{store.address}</p>
              <p className="text-xs text-slate-500 mb-1">Phone: {store.phone}</p>
              <p className="text-xs text-slate-500">{store.openingHours}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
