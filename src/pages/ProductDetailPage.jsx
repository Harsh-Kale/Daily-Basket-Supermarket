import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, CheckCircle2, ArrowLeft } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { INITIAL_PRODUCTS } from '../data/catalogSnapshot';
import { apiRequest } from '../utils/api';
import { formatCurrency, getDisplayPrice, hasDiscount } from '../utils/format';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const initialMatch = INITIAL_PRODUCTS.find((p) => p.slug === slug) || null;
  const [product, setProduct] = useState(initialMatch);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(!initialMatch);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setQuantity(1);
    setNotFound(false);

    apiRequest(`/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRelated(res.related || []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404 && !initialMatch) {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, initialMatch]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center" role="status">
        Loading product details...
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Product Not Found</h1>
        <p className="text-slate-600 mb-6">
          Sorry, we could not find the product you were looking for.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const inStock = product.isAvailable && product.stock > 0;
  const effectivePrice = getDisplayPrice(product);
  const discounted = hasDiscount(product);
  const categoryName = product.category?.name || product.categorySlug?.replace(/-/g, ' ');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: product.images?.map((img) =>
        img.startsWith('http') ? img : `https://dailybasket.vercel.app${img}`
      ),
      description: product.description,
      category: categoryName,
      offers: {
        '@type': 'Offer',
        url: `https://dailybasket.vercel.app/products/${product.slug}`,
        priceCurrency: 'INR',
        price: effectivePrice.toFixed(2),
        availability: inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'Organization',
          name: 'DailyBasket',
        },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://dailybasket.vercel.app/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Shop',
          item: 'https://dailybasket.vercel.app/shop',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: product.name,
          item: `https://dailybasket.vercel.app/products/${product.slug}`,
        },
      ],
    },
  ];

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, quantity);
    showToast(`Added ${quantity} × ${product.name} to your basket`);
  };

  return (
    <>
      <SeoHead
        title={`${product.name} – Buy Online`}
        description={product.description}
        canonicalPath={`/products/${product.slug}`}
        ogType="product"
        ogImage={product.images?.[0]}
        jsonLd={jsonLd}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-brand-700">
            Shop
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="bg-cream-100 rounded-2xl overflow-hidden aspect-[4/3]">
            <img
              src={product.images?.[0] || '/images/products/placeholder.png'}
              alt={product.name}
              width={600}
              height={450}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <Link
              to={`/category/${product.categorySlug}`}
              className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-2 hover:underline"
            >
              {categoryName}
            </Link>

            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{product.name}</h1>
            <p className="text-sm text-slate-500 mb-4">{product.unit || 'each'}</p>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatCurrency(effectivePrice)}
              </span>
              {discounted && (
                <span className="text-lg text-slate-500 line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>

            <div className="mb-6">
              {inStock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-brand-600" aria-hidden="true" />
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-semibold">
                  Currently Out of Stock
                </span>
              )}
            </div>

            <p className="text-slate-700 leading-relaxed mb-8">{product.description}</p>

            <div className="mt-auto flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center border border-slate-300 rounded-xl bg-cream-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-slate-700 hover:bg-slate-200 rounded-l-xl"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span
                  data-testid="detail-quantity"
                  className="px-4 font-bold text-slate-900 min-w-[40px] text-center"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-slate-700 hover:bg-slate-200 rounded-r-xl"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 text-white font-bold hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                Add to Cart
              </button>
            </div>

            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Continue Shopping
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item._id || item.slug} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
