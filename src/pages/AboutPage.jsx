import { Link } from 'react-router-dom';
import { Leaf, HeartHandshake, Award } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us – DailyBasket"
        description="Learn about DailyBasket, our commitment to fresh local produce, fair prices, and serving neighbourhood families."
        canonicalPath="/about"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
          <span className="inline-block px-3 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-semibold mb-4">
            Our Story
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
            Freshness Rooted in Your Neighbourhood
          </h1>
          <p className="text-slate-600 leading-relaxed mb-4">
            DailyBasket started as a single family-run neighbourhood store in Indiranagar with a simple
            promise: make farm-fresh fruit, vegetables, dairy, and pantry essentials accessible to
            every household at honest prices.
          </p>
          <p className="text-slate-600 leading-relaxed">
            Today, across our Bengaluru branches and online store, we partner directly with
            regional growers and artisan bakers so your groceries arrive fresher and stay fresher
            longer.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <Leaf className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 text-lg mb-2">Locally Sourced</h2>
            <p className="text-sm text-slate-600">
              Over 60% of our seasonal produce comes from regional farms within 80 miles.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <HeartHandshake className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 text-lg mb-2">Community First</h2>
            <p className="text-sm text-slate-600">
              Friendly neighbourhood staff and flexible Cash on Delivery for every household.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <Award className="w-8 h-8 text-brand-600 mb-3" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 text-lg mb-2">Quality Guaranteed</h2>
            <p className="text-sm text-slate-600">
              Every item is hand-inspected before packing for your doorstep delivery.
            </p>
          </div>
        </section>

        <div className="text-center">
          <Link
            to="/shop"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-brand-600 text-white font-bold hover:bg-brand-700"
          >
            Explore Our Groceries
          </Link>
        </div>
      </div>
    </>
  );
}
