import { useEffect, useState } from 'react';
import { MapPin, Phone, Clock } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { INITIAL_STORES } from '../data/catalogSnapshot';
import { apiRequest } from '../utils/api';

export function StoresPage() {
  const [stores, setStores] = useState(INITIAL_STORES);

  useEffect(() => {
    apiRequest('/stores')
      .then((res) => {
        if (res.stores?.length) setStores(res.stores);
      })
      .catch(() => {});
  }, []);

  const jsonLd = stores.map((store) => ({
    '@context': 'https://schema.org',
    '@type': 'GroceryStore',
    name: store.name,
    telephone: store.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.address,
      addressCountry: 'IN',
    },
    geo: store.location
      ? {
          '@type': 'GeoCoordinates',
          latitude: store.location.lat,
          longitude: store.location.lng,
        }
      : undefined,
  }));

  return (
    <>
      <SeoHead
        title="Our Stores – Neighbourhood Supermarket Locations"
        description="Find your nearest DailyBasket neighbourhood supermarket branch, opening hours, address, and contact number."
        canonicalPath="/stores"
        jsonLd={jsonLd}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-2xl mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-3">
            Our Neighbourhood Stores
          </h1>
          <p className="text-slate-600">
            Visit any of our local DailyBasket supermarkets for fresh produce, bakery items, and
            friendly community service.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stores.map((store) => (
            <article
              key={store._id || store.name}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col"
            >
              <span className="inline-block w-fit px-3 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-semibold mb-3">
                {store.location?.neighbourhood || 'Neighbourhood Branch'}
              </span>
              <h2 className="text-xl font-bold text-slate-900 mb-4">{store.name}</h2>

              <div className="space-y-3 text-sm text-slate-600 flex-1">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-600 mt-1 shrink-0" aria-hidden="true" />
                  <span>{store.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  <span>{store.phone}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-brand-600 mt-1 shrink-0" aria-hidden="true" />
                  <span>{store.openingHours}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
