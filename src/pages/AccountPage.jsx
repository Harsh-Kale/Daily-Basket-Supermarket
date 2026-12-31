import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, MapPin, User as UserIcon, CheckCircle2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { formatCurrency } from '../utils/format';

export function AccountPage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const orderSuccess = searchParams.get('orderSuccess');

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [newAddress, setNewAddress] = useState({ label: 'Home', street: '', city: '', postcode: '' });

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    apiRequest('/orders')
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name, phone });
      showToast('Profile updated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const updatedAddresses = [...(user?.addresses || []), newAddress];
      await updateProfile({ addresses: updatedAddresses });
      setNewAddress({ label: 'Home', street: '', city: '', postcode: '' });
      showToast('Delivery address saved');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <SeoHead title="My Account" description="Manage your DailyBasket profile and orders." canonicalPath="/account" noindex />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">My Account</h1>
          <p className="text-sm text-slate-600">Signed in as {user?.email}</p>
        </div>

        {orderSuccess && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-brand-50 border border-brand-200 text-brand-900 flex items-center gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" aria-hidden="true" />
            <span className="text-sm font-medium">
              Order <strong>{orderSuccess}</strong> has been confirmed! Payment method: Cash on Delivery.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile & Addresses */}
          <div className="space-y-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <UserIcon className="w-5 h-5 text-brand-600" aria-hidden="true" />
                Personal Information
              </h2>
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label htmlFor="acc-name" className="block text-xs font-medium text-slate-600 mb-1">
                    Full Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="acc-phone" className="block text-xs font-medium text-slate-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="acc-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
                >
                  Update Profile
                </button>
              </form>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-brand-600" aria-hidden="true" />
                Delivery Addresses
              </h2>
              {user?.addresses?.length ? (
                <ul className="space-y-2 mb-4 text-sm">
                  {user.addresses.map((addr, i) => (
                    <li key={addr._id || i} className="p-3 rounded-xl bg-cream-50 border border-slate-200">
                      <span className="font-semibold text-slate-900 block">{addr.label}</span>
                      <span className="text-slate-600">
                        {addr.street}, {addr.city}, {addr.postcode}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 mb-4">No saved addresses yet.</p>
              )}

              <form onSubmit={handleAddAddress} className="space-y-2.5 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-700">Add New Address</p>
                <input
                  type="text"
                  required
                  placeholder="Label (e.g. Home, Office)"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Street Address"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Postcode"
                    value={newAddress.postcode}
                    onChange={(e) => setNewAddress({ ...newAddress, postcode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Save Address
                </button>
              </form>
            </section>
          </div>

          {/* Order History */}
          <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-brand-600" aria-hidden="true" />
              Order History
            </h2>

            {loadingOrders ? (
              <p className="text-sm text-slate-500">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-slate-600">You have not placed any orders yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article
                    key={order._id}
                    className="border border-slate-200 rounded-2xl p-4 hover:border-brand-300 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div>
                        <span className="font-bold text-slate-900">{order.orderNumber}</span>
                        <span className="text-xs text-slate-500 ml-3">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-semibold">
                          {order.orderStatus}
                        </span>
                        <span className="font-bold text-slate-900">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 mb-3">
                      {order.items.length} item(s) · {order.paymentMethod} ({order.paymentStatus}) ·
                      Deliver to: {order.deliveryAddress?.street}, {order.deliveryAddress?.postcode}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedOrder(selectedOrder?._id === order._id ? null : order)
                      }
                      className="text-xs font-semibold text-brand-700 hover:underline"
                    >
                      {selectedOrder?._id === order._id ? 'Hide Details' : 'View Order Details'}
                    </button>

                    {selectedOrder?._id === order._id && (
                      <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-slate-700">
                            <span>
                              {item.quantity} × {item.name}
                            </span>
                            <span>{formatCurrency(item.lineTotal)}</span>
                          </div>
                        ))}
                        <div className="flex justify-between text-slate-500 pt-1">
                          <span>Delivery Charge</span>
                          <span>
                            {order.deliveryCharge === 0 ? 'Free' : formatCurrency(order.deliveryCharge)}
                          </span>
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
