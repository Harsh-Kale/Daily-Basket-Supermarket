import { Link } from 'react-router-dom';
import { ShoppingBasket, Phone, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2 text-white font-bold text-lg mb-3">
            <ShoppingBasket className="w-6 h-6 text-brand-500" aria-hidden="true" />
            <span>DailyBasket</span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your trusted neighbourhood supermarket bringing farm-fresh produce, artisan bakery, and
            everyday pantry essentials straight to your door.
          </p>
        </div>

        <div>
          <h2 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
            Shop Groceries
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/shop" className="hover:text-white transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/category/fresh-fruits" className="hover:text-white transition-colors">
                Fresh Fruits
              </Link>
            </li>
            <li>
              <Link to="/category/fresh-vegetables" className="hover:text-white transition-colors">
                Fresh Vegetables
              </Link>
            </li>
            <li>
              <Link to="/category/dairy-and-eggs" className="hover:text-white transition-colors">
                Dairy &amp; Eggs
              </Link>
            </li>
            <li>
              <Link to="/category/bakery-and-bread" className="hover:text-white transition-colors">
                Bakery &amp; Bread
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
            Customer Care
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/stores" className="hover:text-white transition-colors">
                Store Locations
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white transition-colors">
                About DailyBasket
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/account" className="hover:text-white transition-colors">
                My Orders &amp; Account
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
            Head Office
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" aria-hidden="true" />
              <span>42, 100 Feet Road, Indiranagar, Bengaluru 560038</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
              <span>+91 80 4123 8910</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
              <span>support@dailybasket.local</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 px-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} DailyBasket Neighbourhood Supermarkets. All rights reserved.
      </div>
    </footer>
  );
}
