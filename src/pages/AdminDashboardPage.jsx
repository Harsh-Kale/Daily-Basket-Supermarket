import { useCallback, useEffect, useState } from 'react';
import { Package, ShoppingBag, Users, IndianRupee, Plus, Trash2, Edit2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { formatCurrency } from '../utils/format';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: 'fresh-fruits',
    price: '',
    discountPrice: '',
    stock: '25',
    unit: 'each',
    image: '/images/products/fresh-organic-apples.png',
    isFeatured: false,
    isBestSeller: false,
  });

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    image: '/images/categories/fresh-fruits.png',
  });

  const [storeForm, setStoreForm] = useState({
    name: '',
    address: '',
    phone: '',
    openingHours: '',
    neighbourhood: '',
    lat: '51.52',
    lng: '-0.33',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, catRes, ordRes, storeRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/products?limit=50'),
        apiRequest('/categories'),
        apiRequest('/orders?scope=all'),
        apiRequest('/stores'),
      ]);
      setStats(statsRes.stats);
      setCustomers(statsRes.customers || []);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setOrders(ordRes.orders || []);
      setStores(storeRes.stores || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: productForm.name,
        description: productForm.description,
        category: productForm.category,
        price: Number(productForm.price),
        discountPrice: productForm.discountPrice ? Number(productForm.discountPrice) : null,
        stock: Number(productForm.stock),
        unit: productForm.unit,
        images: [productForm.image],
        isAvailable: Number(productForm.stock) > 0,
        isFeatured: productForm.isFeatured,
        isBestSeller: productForm.isBestSeller,
      };

      if (editingId) {
        await apiRequest(`/products/${editingId}`, { method: 'PUT', body: payload });
        showToast('Product updated');
      } else {
        await apiRequest('/products', { method: 'POST', body: payload });
        showToast('Product created');
      }

      setEditingId(null);
      setProductForm({
        name: '',
        description: '',
        category: categories[0]?.slug || 'fresh-fruits',
        price: '',
        discountPrice: '',
        stock: '25',
        unit: 'each',
        image: '/images/products/fresh-organic-apples.png',
        isFeatured: false,
        isBestSeller: false,
      });
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEditProduct = (p) => {
    setEditingId(p._id);
    setProductForm({
      name: p.name,
      description: p.description,
      category: p.categorySlug || 'fresh-fruits',
      price: String(p.price),
      discountPrice: p.discountPrice ? String(p.discountPrice) : '',
      stock: String(p.stock),
      unit: p.unit || 'each',
      image: p.images?.[0] || '/images/products/fresh-organic-apples.png',
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
    });
    setTab('products');
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleQuickStock = async (id, stock) => {
    try {
      await apiRequest(`/products/${id}`, {
        method: 'PATCH',
        body: { stock: Number(stock), isAvailable: Number(stock) > 0 },
      });
      showToast('Inventory updated');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId, orderStatus) => {
    try {
      await apiRequest(`/orders/${orderId}`, {
        method: 'PATCH',
        body: { orderStatus },
      });
      showToast(`Order marked as ${orderStatus}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/categories', { method: 'POST', body: categoryForm });
      setCategoryForm({
        name: '',
        description: '',
        image: '/images/categories/fresh-fruits.png',
      });
      showToast('Category added');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/stores', {
        method: 'POST',
        body: {
          name: storeForm.name,
          address: storeForm.address,
          phone: storeForm.phone,
          openingHours: storeForm.openingHours,
          location: {
            lat: Number(storeForm.lat),
            lng: Number(storeForm.lng),
            neighbourhood: storeForm.neighbourhood,
          },
        },
      });
      setStoreForm({
        name: '',
        address: '',
        phone: '',
        openingHours: '',
        neighbourhood: '',
        lat: '51.52',
        lng: '-0.33',
      });
      showToast('Store branch added');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <SeoHead title="Admin Dashboard" description="DailyBasket store management." canonicalPath="/admin" noindex />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-600">
              Manage products, inventory, categories, orders, customers, and store branches.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
          {[
            ['overview', 'Overview'],
            ['products', 'Products & Inventory'],
            ['orders', 'Orders'],
            ['categories', 'Categories'],
            ['stores', 'Branches'],
            ['customers', 'Customers'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === key
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && !stats ? (
          <p className="text-sm text-slate-500">Loading dashboard...</p>
        ) : (
          <>
            {tab === 'overview' && stats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <Package className="w-7 h-7 text-brand-600 mb-2" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-500 uppercase">Total Products</p>
                  <p className="text-3xl font-extrabold text-slate-900">{stats.totalProducts}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <ShoppingBag className="w-7 h-7 text-brand-600 mb-2" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-500 uppercase">Total Orders</p>
                  <p className="text-3xl font-extrabold text-slate-900">{stats.totalOrders}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <Users className="w-7 h-7 text-brand-600 mb-2" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-500 uppercase">Total Customers</p>
                  <p className="text-3xl font-extrabold text-slate-900">{stats.totalCustomers}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <IndianRupee className="w-7 h-7 text-brand-600 mb-2" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-500 uppercase">Total Sales</p>
                  <p className="text-3xl font-extrabold text-brand-700">
                    {formatCurrency(stats.totalSales)}
                  </p>
                </div>
              </div>
            )}

            {tab === 'products' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 h-fit"
                >
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingId ? 'Edit Product' : 'Add New Product'}
                  </h2>

                  <div>
                    <label htmlFor="prod-name" className="block text-xs font-medium text-slate-700 mb-1">
                      Product Name
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="prod-desc" className="block text-xs font-medium text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      id="prod-desc"
                      rows={3}
                      required
                      minLength={10}
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({ ...productForm, description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="prod-cat" className="block text-xs font-medium text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        id="prod-cat"
                        value={productForm.category}
                        onChange={(e) =>
                          setProductForm({ ...productForm, category: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="prod-unit" className="block text-xs font-medium text-slate-700 mb-1">
                        Unit
                      </label>
                      <input
                        id="prod-unit"
                        type="text"
                        value={productForm.unit}
                        onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label htmlFor="prod-price" className="block text-xs font-medium text-slate-700 mb-1">
                        Price (₹)
                      </label>
                      <input
                        id="prod-price"
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-disc" className="block text-xs font-medium text-slate-700 mb-1">
                        Discount (₹)
                      </label>
                      <input
                        id="prod-disc"
                        type="number"
                        step="0.01"
                        min="0"
                        value={productForm.discountPrice}
                        onChange={(e) =>
                          setProductForm({ ...productForm, discountPrice: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-stock" className="block text-xs font-medium text-slate-700 mb-1">
                        Stock
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        min="0"
                        required
                        value={productForm.stock}
                        onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prod-img" className="block text-xs font-medium text-slate-700 mb-1">
                      Image Path
                    </label>
                    <input
                      id="prod-img"
                      type="text"
                      required
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="flex gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={productForm.isFeatured}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isFeatured: e.target.checked })
                        }
                      />
                      Featured
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={productForm.isBestSeller}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isBestSeller: e.target.checked })
                        }
                      />
                      Best Seller
                    </label>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      {editingId ? 'Update Product' : 'Add Product'}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">
                    Catalog &amp; Inventory ({products.length})
                  </h2>
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                      <tr>
                        <th className="py-2 pr-3">Product</th>
                        <th className="py-2 pr-3">Price</th>
                        <th className="py-2 pr-3">Stock</th>
                        <th className="py-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td className="py-3 pr-3 font-medium text-slate-900">{p.name}</td>
                          <td className="py-3 pr-3">{formatCurrency(p.discountPrice || p.price)}</td>
                          <td className="py-3 pr-3">
                            <input
                              type="number"
                              min="0"
                              defaultValue={p.stock}
                              aria-label={`Stock for ${p.name}`}
                              onBlur={(e) => {
                                if (Number(e.target.value) !== p.stock) {
                                  handleQuickStock(p._id, e.target.value);
                                }
                              }}
                              className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-xs"
                            />
                          </td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleEditProduct(p)}
                              aria-label={`Edit ${p.name}`}
                              className="p-1.5 text-slate-600 hover:text-brand-700"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p._id)}
                              aria-label={`Delete ${p.name}`}
                              className="p-1.5 text-slate-500 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  Customer Orders ({orders.length})
                </h2>
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="py-2 pr-3">Order #</th>
                      <th className="py-2 pr-3">Customer</th>
                      <th className="py-2 pr-3">Total</th>
                      <th className="py-2 pr-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((ord) => (
                      <tr key={ord._id}>
                        <td className="py-3 pr-3 font-bold">{ord.orderNumber}</td>
                        <td className="py-3 pr-3">{ord.userId?.name || ord.deliveryAddress?.fullName}</td>
                        <td className="py-3 pr-3">{formatCurrency(ord.totalAmount)}</td>
                        <td className="py-3 pr-3">
                          <select
                            value={ord.orderStatus}
                            aria-label={`Order status for ${ord.orderNumber}`}
                            onChange={(e) => handleOrderStatus(ord._id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'categories' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <form
                  onSubmit={handleCreateCategory}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 h-fit"
                >
                  <h2 className="text-lg font-bold text-slate-900">Add Category</h2>
                  <input
                    type="text"
                    required
                    placeholder="Category Name"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={categoryForm.description}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Image path"
                    value={categoryForm.image}
                    onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold"
                  >
                    Create Category
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h2 className="text-lg font-bold text-slate-900">Categories ({categories.length})</h2>
                  {categories.map((c) => (
                    <div key={c._id} className="p-3 rounded-xl bg-cream-50 border border-slate-200">
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-600">{c.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'stores' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <form
                  onSubmit={handleCreateStore}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 h-fit"
                >
                  <h2 className="text-lg font-bold text-slate-900">Add Supermarket Branch</h2>
                  <input
                    type="text"
                    required
                    placeholder="Branch Name"
                    value={storeForm.name}
                    onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street Address"
                    value={storeForm.address}
                    onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone"
                    value={storeForm.phone}
                    onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Opening Hours"
                    value={storeForm.openingHours}
                    onChange={(e) => setStoreForm({ ...storeForm, openingHours: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold"
                  >
                    Add Branch
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h2 className="text-lg font-bold text-slate-900">Active Branches ({stores.length})</h2>
                  {stores.map((s) => (
                    <div key={s._id} className="p-3 rounded-xl bg-cream-50 border border-slate-200">
                      <p className="font-bold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-600">{s.address}</p>
                      <p className="text-xs text-slate-500">{s.openingHours}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'customers' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  Registered Customers ({customers.length})
                </h2>
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Phone</th>
                      <th className="py-2">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => (
                      <tr key={c._id}>
                        <td className="py-3 pr-3 font-medium">{c.name}</td>
                        <td className="py-3 pr-3">{c.email}</td>
                        <td className="py-3 pr-3">{c.phone}</td>
                        <td className="py-3 text-slate-500">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
