import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Truck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { formatCurrency, getDisplayPrice } from '../utils/format';

export function CheckoutPage() {
  const { user, isAuthenticated } = useAuth();
  const { items, subtotal, deliveryCharge, totalAmount, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
      const defaultAddr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      if (defaultAddr) {
        setStreet((prev) => prev || defaultAddr.street || '');
        setCity((prev) => prev || defaultAddr.city || '');
        setPostcode((prev) => prev || defaultAddr.postcode || '');
      }
    }
  }, [user]);

  const handleSelectSavedAddress = (addr) => {
    setStreet(addr.street);
    setCity(addr.city);
    setPostcode(addr.postcode);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        items: items.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
        deliveryAddress: {
          fullName,
          phone,
          street,
          city,
          postcode,
        },
        paymentMethod: 'COD',
        notes,
      };

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: payload,
      });

      clearCart();
      showToast(`Order ${res.order.orderNumber} placed successfully!`);
      navigate(`/account?orderSuccess=${encodeURIComponent(res.order.orderNumber)}`);
    } catch (err) {
      setError(err.message || 'Could not place your order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <SeoHead title="Checkout" description="Complete your DailyBasket order." canonicalPath="/checkout" noindex />
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Sign In to Checkout</h1>
        <p className="text-slate-600 text-sm mb-6">
          Please log in or create a customer account to place your grocery order and track delivery.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            state={{ from: '/checkout' }}
            className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            state={{ from: '/checkout' }}
            className="px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <SeoHead title="Checkout" description="Complete your DailyBasket order." canonicalPath="/checkout" noindex />
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Your Basket is Empty</h1>
        <p className="text-slate-600 text-sm mb-6">Add groceries before proceeding to checkout.</p>
        <Link
          to="/shop"
          className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead title="Checkout" description="Complete your DailyBasket order." canonicalPath="/checkout" noindex />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-6">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handlePlaceOrder} className="lg:col-span-2 space-y-6">
            {error && (
              <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                {error}
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Delivery Information</h2>

              {user?.addresses?.length > 0 && (
                <div className="pb-2">
                  <p className="text-xs font-semibold text-slate-600 mb-2">Saved Addresses:</p>
                  <div className="flex flex-wrap gap-2">
                    {user.addresses.map((addr, idx) => (
                      <button
                        key={addr._id || idx}
                        type="button"
                        onClick={() => handleSelectSavedAddress(addr)}
                        className="px-3 py-1.5 rounded-lg border border-brand-200 bg-brand-50 text-xs font-medium text-brand-800 hover:bg-brand-100"
                      >
                        {addr.label}: {addr.street}, {addr.postcode}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-name" className="block text-sm font-medium text-slate-700 mb-1">
                    Recipient Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-sm font-medium text-slate-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="checkout-street" className="block text-sm font-medium text-slate-700 mb-1">
                  Street Address
                </label>
                <input
                  id="checkout-street"
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. 14, 12th Main Road, Indiranagar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-city" className="block text-sm font-medium text-slate-700 mb-1">
                    Town / City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-postcode" className="block text-sm font-medium text-slate-700 mb-1">
                    PIN Code
                  </label>
                  <input
                    id="checkout-postcode"
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="e.g. 560038"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-sm font-medium text-slate-700 mb-1">
                  Delivery Notes (optional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code, safe place instructions..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-3">Payment Method</h2>
              <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-brand-600 bg-brand-50 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked
                  readOnly
                  className="mt-1 text-brand-600"
                />
                <div>
                  <span className="font-bold text-slate-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-brand-700" aria-hidden="true" />
                    Cash on Delivery (COD)
                  </span>
                  <span className="text-xs text-slate-600 block mt-0.5">
                    Pay in cash when your DailyBasket driver delivers your order.
                  </span>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl bg-brand-600 text-white font-bold text-base hover:bg-brand-700 disabled:bg-slate-400 transition-colors inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              {submitting ? 'Placing Your Order...' : `Place Order (${formatCurrency(totalAmount)})`}
            </button>
          </form>

          <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>
            <ul className="divide-y divide-slate-100 mb-4">
              {items.map((item) => {
                const price = getDisplayPrice(item);
                return (
                  <li key={item._id} className="py-2.5 flex justify-between text-sm gap-3">
                    <span className="text-slate-700">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-semibold text-slate-900 shrink-0">
                      {formatCurrency(price * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="space-y-2 text-sm border-t border-slate-200 pt-4">
              <div className="flex justify-between">
                <dt className="text-slate-600">Subtotal</dt>
                <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Delivery</dt>
                <dd className="font-semibold">
                  {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                <dt>Total</dt>
                <dd className="text-brand-700">{formatCurrency(totalAmount)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </>
  );
}
