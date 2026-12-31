import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/catalogSnapshot';
import { apiRequest } from '../utils/api';

export function ShopPage() {
  const { slug: routeCategorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState(() => {
    if (routeCategorySlug) {
      return INITIAL_PRODUCTS.filter((p) => p.categorySlug === routeCategorySlug);
    }
    return INITIAL_PRODUCTS;
  });
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: INITIAL_PRODUCTS.length });
  const [loading, setLoading] = useState(false);

  const search = searchParams.get('search') || '';
  const selectedCategory = routeCategorySlug || searchParams.get('category') || 'all';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'popular';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const offersOnly = searchParams.get('offers') === 'true';
  const page = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    apiRequest('/categories')
      .then((res) => {
        if (res.categories?.length) setCategories(res.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (selectedCategory && selectedCategory !== 'all') qs.set('category', selectedCategory);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (sort) qs.set('sort', sort);
    if (inStockOnly) qs.set('inStock', 'true');
    if (offersOnly) qs.set('offers', 'true');
    qs.set('page', String(page));
    qs.set('limit', '12');

    apiRequest(`/products?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.products || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {
        // Keep initial snapshot on failure
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, selectedCategory, minPrice, maxPrice, sort, inStockOnly, offersOnly, page]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('search', searchInput.trim());
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const pageTitle = activeCategoryObj
    ? `${activeCategoryObj.name} – Shop Groceries`
    : 'Shop All Groceries';
  const pageDescription = activeCategoryObj
    ? activeCategoryObj.description
    : 'Browse fresh fruits, vegetables, dairy, bakery, pantry staples, and beverages at DailyBasket.';

  return (
    <>
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        canonicalPath={routeCategorySlug ? `/category/${routeCategorySlug}` : '/shop'}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{pageTitle}</h1>
          <p className="text-slate-600 text-sm">{pageDescription}</p>
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <form onSubmit={handleSearchSubmit} className="md:col-span-2 flex gap-2" role="search">
              <label htmlFor="shop-search" className="sr-only">
                Search products
              </label>
              <input
                id="shop-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products by name..."
                className="flex-1 px-4 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 inline-flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Search
              </button>
            </form>

            <div>
              <label htmlFor="category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) => updateFilter('category', e.target.value)}
                disabled={Boolean(routeCategorySlug)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-100"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sort-select" className="sr-only">
                Sort products
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Sort: Newest</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-sm">
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              Filters:
            </span>

            <div className="flex items-center gap-2">
              <label htmlFor="min-price" className="text-slate-600 text-xs">
                Min ₹
              </label>
              <input
                id="min-price"
                type="number"
                min="0"
                step="0.5"
                value={minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
              />
              <label htmlFor="max-price" className="text-slate-600 text-xs">
                Max ₹
              </label>
              <input
                id="max-price"
                type="number"
                min="0"
                step="0.5"
                value={maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateFilter('inStock', e.target.checked)}
                className="rounded text-brand-600"
              />
              <span className="text-slate-700">In Stock Only</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={offersOnly}
                onChange={(e) => updateFilter('offers', e.target.checked)}
                className="rounded text-brand-600"
              />
              <span className="text-slate-700">Special Offers</span>
            </label>

            <span className="ml-auto text-xs text-slate-500">
              Showing {products.length} of {pagination.total} products
            </span>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-busy="true">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <h2 className="text-lg font-bold text-slate-900 mb-2">No matching products found</h2>
            <p className="text-sm text-slate-600 mb-4">
              Try adjusting your search or clearing the active filters.
            </p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="px-5 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id || product.slug} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateFilter('page', page - 1)}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm font-semibold text-slate-700">
              Page {page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => updateFilter('page', page + 1)}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </>
  );
}
