import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { DESTINATIONS } from '../data/destinations';

export const DestinationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { startDirectBooking, formatPrice, routes } = useApp();
  const [selectedSlug, setSelectedSlug] = useState<string>('all');

  const visibleDestinations =
    selectedSlug === 'all'
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.slug === selectedSlug);

  const handleBookDestination = (cityName: string) => {
    startDirectBooking(
      {
        serviceType: cityName.toLowerCase().includes('jeddah') ? 'airport' : 'intercity',
        pickupLocation: cityName,
      },
      1
    );
    navigate('/booking');
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-[#F4F8F5] via-[#edf5f0] to-[#FAFCF8] pt-12 pb-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="animate-hero-in inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-[#064B3B] text-xs font-bold uppercase tracking-widest mb-4">
            <MapPin className="w-3.5 h-3.5 text-[#F39A35]" />
            <span>Western Saudi Arabia Coverage</span>
          </span>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-[#064B3B] leading-tight mb-4 text-balance">
            Destinations Across the <span className="text-[#F39A35]">Holy Cities &amp; Beyond</span>
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed mb-8">
            Explore our core service destinations—Jeddah, Makkah, Madinah, Taif, and Badr—with dedicated airport pickups, hotel transfers, and heritage tours.
          </p>

          <div className="animate-hero-in-delay-2 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSlug('all')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                selectedSlug === 'all'
                  ? 'bg-[#064B3B] text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:border-[#064B3B]'
              }`}
            >
              All Destinations
            </button>
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => setSelectedSlug(dest.slug)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  selectedSlug === dest.slug
                    ? 'bg-[#064B3B] text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-[#064B3B]'
                }`}
              >
                {dest.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Showcase */}
      <section className="py-12 px-4 max-w-7xl mx-auto space-y-12">
        {visibleDestinations.map((dest, idx) => {
          const relatedRoutes = routes.filter((r) =>
            dest.popularRouteIds.includes(r.id)
          );
          const isReversed = idx % 2 === 1;

          return (
            <RevealOnScroll
              key={dest.id}
              direction={isReversed ? 'right' : 'left'}
              intensity="strong"
              delayMs={(idx % 2) * 70}
            >
              <article className="group bg-white rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div
                  className={`lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] overflow-hidden ${
                    isReversed ? 'lg:order-2' : ''
                  }`}
                >
                  <SafeImage
                    src={dest.heroImage}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                  />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-xs font-semibold text-[#F39A35] block mb-1">
                    {dest.arabicLabel}
                  </span>
                  <h2 className="text-2xl font-extrabold">{dest.name}</h2>
                </div>
              </div>

              <div
                className={`lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between ${
                  isReversed ? 'lg:order-1' : ''
                }`}
              >
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                    {dest.tagline}
                  </span>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                    {dest.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#064B3B] mb-2.5">
                        Available Services
                      </h3>
                      <ul className="space-y-2 text-xs text-gray-700">
                        {dest.services.map((svc) => (
                          <li key={svc} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{svc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#064B3B] mb-2.5">
                        Popular Routes
                      </h3>
                      <div className="space-y-2">
                        {relatedRoutes.map((route) => (
                          <button
                            key={route.id}
                            type="button"
                            onClick={() => {
                              startDirectBooking(
                                {
                                  serviceType: route.type === 'airport' ? 'airport' : 'intercity',
                                  pickupLocation: route.from,
                                  dropoffLocation: route.to,
                                  customBaseFareSar: route.baseFareSar,
                                },
                                2
                              );
                              navigate('/booking');
                            }}
                            className="w-full text-left bg-[#F4F8F5] hover:bg-[#EBF5F0] border border-emerald-100 rounded-xl px-3 py-2 flex items-center justify-between gap-2 transition cursor-pointer"
                          >
                            <span className="text-xs font-semibold text-[#064B3B] truncate">
                              {route.label}
                            </span>
                            <span className="text-xs font-extrabold text-[#F39A35] shrink-0 tabular-nums">
                              {formatPrice(route.baseFareSar)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2 text-[11px] text-gray-500">
                    {dest.highlights.map((h, i) => (
                      <span key={h}>
                        {h}
                        {i < dest.highlights.length - 1 && ' · '}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookDestination(dest.name)}
                    className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-5 rounded-full shadow-sm transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Book in {dest.name.split(' ')[0]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                </div>
              </article>
            </RevealOnScroll>
          );
        })}
      </section>

      <CtaBanner />
    </div>
  );
};
