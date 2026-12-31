import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  getDiscountPercent,
  getDisplayPrice,
  hasDiscount,
} from '../utils/format';

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const inStock = product.isAvailable && product.stock > 0;
  const discounted = hasDiscount(product);
  const discountPct = getDiscountPercent(product);
  const displayPrice = getDisplayPrice(product);

  const handleAdd = () => {
    if (!inStock) return;
    addItem(product, 1);
    showToast(`Added ${product.name} to your basket`);
  };

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <Link
        to={`/products/${product.slug}`}
        className="relative block bg-cream-100 aspect-[4/3] overflow-hidden"
      >
        <img
          src={product.images?.[0] || '/images/products/placeholder.png'}
          alt={product.name}
          width={400}
          height={300}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discounted && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-xs font-bold">
            Save {discountPct}%
          </span>
        )}
        {!inStock && (
          <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-slate-800/85 text-white text-xs font-semibold">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs font-medium text-brand-700 uppercase tracking-wide mb-1">
          {product.category?.name || product.categorySlug?.replace(/-/g, ' ')}
        </p>

        <h3 className="font-semibold text-slate-900 text-base leading-snug mb-1">
          <Link to={`/products/${product.slug}`} className="hover:text-brand-700">
            {product.name}
          </Link>
        </h3>

        <p className="text-xs text-slate-500 mb-3">{product.unit || 'each'}</p>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(displayPrice)}
            </span>
            {discounted && (
              <span className="text-xs text-slate-500 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{inStock ? 'Add' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
