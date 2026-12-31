import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useCart } from '../context/CartContext';
import {
  formatCurrency,
  FREE_DELIVERY_THRESHOLD,
  getDisplayPrice,
} from '../utils/format';

export function CartPage() {
  const {
    items,
    subtotal,
    deliveryCharge,
    totalAmount,
    amountToFreeDelivery,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <>
      <SeoHead
        title="Shopping Cart"
        description="Review items in your DailyBasket shopping cart and proceed to checkout."
        canonicalPath="/cart"
        noindex
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-6">Your Shopping Basket</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
            <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Your basket is empty</h2>
            <p className="text-slate-600 text-sm mb-6">
              Add fresh fruits, vegetables, dairy, and pantry essentials to get started.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
            >
              Start Shopping
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const unitPrice = getDisplayPrice(item);
                const lineTotal = unitPrice * item.quantity;
                return (
                  <div
                    key={item._id}
                    data-testid={`cart-item-${item.slug}`}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      width={96}
                      height={72}
                      className="w-24 h-20 rounded-xl object-cover bg-cream-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.slug}`}
                        className="font-bold text-slate-900 hover:text-brand-700 block truncate"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500 mb-1">{item.unit}</p>
                      <p className="text-sm font-semibold text-brand-700">
                        {formatCurrency(unitPrice)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="inline-flex items-center border border-slate-300 rounded-xl bg-cream-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="p-2 hover:bg-slate-200 rounded-l-xl"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span
                          data-testid={`cart-qty-${item.slug}`}
                          className="px-3 text-sm font-bold min-w-[32px] text-center"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="p-2 hover:bg-slate-200 rounded-r-xl"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right min-w-[72px]">
                        <p className="font-bold text-slate-900">{formatCurrency(lineTotal)}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item._id)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <Link
                to="/shop"
                className="inline-block text-sm font-semibold text-brand-700 hover:underline pt-2"
              >
                ← Continue Shopping
              </Link>
            </div>

            <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Order Summary</h2>

              {amountToFreeDelivery > 0 ? (
                <div className="mb-4 p-3 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-900">
                  Add <strong>{formatCurrency(amountToFreeDelivery)}</strong> more for{' '}
                  <strong>Free Delivery</strong> (orders over {formatCurrency(FREE_DELIVERY_THRESHOLD)}).
                </div>
              ) : (
                <div className="mb-4 p-3 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-900 font-semibold">
                  You qualify for Free Neighbourhood Delivery!
                </div>
              )}

              <dl className="space-y-3 text-sm border-b border-slate-200 pb-4 mb-4">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Subtotal</dt>
                  <dd data-testid="cart-subtotal" className="font-semibold text-slate-900">
                    {formatCurrency(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Delivery Charge</dt>
                  <dd data-testid="cart-delivery" className="font-semibold text-slate-900">
                    {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                  </dd>
                </div>
              </dl>

              <div className="flex justify-between items-baseline mb-6">
                <span className="text-base font-bold text-slate-900">Total</span>
                <span data-testid="cart-total" className="text-2xl font-extrabold text-brand-700">
                  {formatCurrency(totalAmount)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 text-white font-bold hover:bg-brand-700 transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
