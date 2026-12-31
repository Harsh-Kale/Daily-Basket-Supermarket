import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBasket, ShoppingCart, Search, User, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-700 font-semibold' : 'text-slate-700 hover:text-brand-700'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="bg-brand-800 text-white text-xs py-1.5 px-4 text-center">
        Free neighbourhood delivery on orders over ₹499 · Fresh groceries delivered daily
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-brand-700 font-bold text-xl shrink-0"
          aria-label="DailyBasket Home"
        >
          <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <ShoppingBasket className="w-5 h-5" aria-hidden="true" />
          </span>
          <span>DailyBasket</span>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md" role="search">
          <label htmlFor="navbar-search" className="sr-only">
            Search groceries
          </label>
          <div className="relative w-full">
            <input
              id="navbar-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search apples, milk, sourdough..."
              className="w-full pl-4 pr-10 py-2 rounded-full border border-slate-300 bg-cream-50 text-sm text-slate-800 focus:border-brand-600 focus:bg-white"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-brand-700"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/stores" className={navLinkClass}>
            Our Stores
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-800 border border-brand-200 text-xs font-semibold hover:bg-brand-100"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Admin
            </Link>
          )}

          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User className="w-4 h-4 text-brand-700" aria-hidden="true" />
                <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-medium text-slate-600 hover:text-red-700 px-2 py-1"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              Sign In
            </Link>
          )}

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${itemCount} items`}
            className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="cart-badge"
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-brand-800 text-xs font-bold"
            >
              {itemCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} role="search">
            <label htmlFor="mobile-search" className="sr-only">
              Search groceries
            </label>
            <div className="relative">
              <input
                id="mobile-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-4 pr-10 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-800 font-medium">
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-800 font-medium">
              Shop All Groceries
            </Link>
            <Link to="/stores" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-800 font-medium">
              Our Stores
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-800 font-medium">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-800 font-medium">
              Contact Us
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="py-1.5 text-brand-700 font-semibold">
                  My Account
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-1.5 text-brand-700 font-semibold">
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-left py-1.5 text-red-700 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="py-1.5 text-brand-700 font-semibold">
                Sign In / Register
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
