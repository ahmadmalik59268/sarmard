import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Handshake,
  MapPin,
  MessageCircle,
  MessageSquare,
  Star,
} from 'lucide-react';
import { BookingSearchWidget } from '../components/BookingSearchWidget';
import { CoverageAccordion } from '../components/CoverageAccordion';
import { CtaBanner } from '../components/CtaBanner';
import { FaqAccordion } from '../components/FaqAccordion';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { startDirectBooking, formatPrice, vehicles, getVehicle, testimonials, faqs } = useApp();

  const staria = getVehicle('hyundai-staria');
  const [stariaImageIdx, setStariaImageIdx] = useState(0);
  const [reviewIdx, setReviewIdx] = useState(0);

  const stariaThumbs = staria.images.slice(1, 5);
  const activeStariaPhoto = staria.images[stariaImageIdx] || staria.images[0];
  const safeReviewIdx = testimonials.length > 0 ? reviewIdx % testimonials.length : 0;
  const currentReview = testimonials[safeReviewIdx];

  const featuredOther = vehicles.filter((v) =>
    ['toyota-camry', 'hyundai-sonata', 'gmc-yukon', 'toyota-hiace'].includes(v.id)
  );
  const homeVehicles = featuredOther.length > 0 ? featuredOther : vehicles.slice(0, 4);

  const handleQuickBookVehicle = (vehicleId: string) => {
    startDirectBooking({ vehicleId }, 1);
    navigate('/booking');
  };

  const handleQuickServiceBook = (
    serviceType: 'airport' | 'intercity' | 'ziyarat' | 'custom',
    pickupLocation: string,
    dropoffLocation: string
  ) => {
    startDirectBooking({ serviceType, pickupLocation, dropoffLocation }, 2);
    navigate('/booking');
  };

  const prevReview = () => {
    if (testimonials.length === 0) return;
    setReviewIdx((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const nextReview = () => {
    if (testimonials.length === 0) return;
    setReviewIdx((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const tickerItems = [
    { label: 'Jeddah Airport', to: '/airport-transfer' },
    { label: 'Makkah', to: '/destinations' },
    { label: 'Madinah', to: '/destinations' },
    { label: 'Taif', to: '/ziyarat' },
    { label: 'Badr Ziyarat', to: '/ziyarat' },
    { label: 'Hotel Transfers', to: '/intercity' },
    { label: 'Train Station Rides', to: '/intercity' },
  ];

  return (
    <div>
      {/* Full-Bleed Bright Daytime Khana Kaaba Hero Banner */}
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-24 overflow-hidden bg-[#F4F8F5]">
        {/* Background Image of Masjid Al-Haram / Khana Kaaba */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          <SafeImage
            src={STITCH_IMAGES.masjidHaram}
            alt=""
            className="w-full h-full object-cover object-center animate-hero-bg"
          />
          {/* Luminous bright white/sky-blue top gradient so headline stays ultra-crisp while Kaaba shines brightly below */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/92 via-white/55 to-black/10" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 mb-10 sm:mb-12">
          <h1 className="animate-hero-in text-3xl sm:text-5xl lg:text-[48px] font-extrabold text-[#064B3B] leading-tight mb-4 text-balance">
            Your Trusted Ride Partner <br className="hidden sm:inline" />
            for <span className="text-[#F39A35]">Airport Transfers</span> &amp;{' '}
            <span className="text-[#F39A35]">Ziyarat Trips</span>
          </h1>
          <p className="animate-hero-in-delay text-sm sm:text-base text-[#032F27] font-medium max-w-2xl mx-auto leading-relaxed bg-white/65 backdrop-blur-[2px] rounded-2xl px-4 py-2 inline-block">
            With Sarmad Cabs, book a private car with a professional driver for Jeddah Airport pickups, Makkah and Madinah transfers and ziyarat trips. Pre-book in minutes and confirm your journey easily.
          </p>
        </div>

        {/* Floating Booking Search Widget */}
        <div className="animate-hero-in-delay-2 relative z-10">
          <BookingSearchWidget />
        </div>
      </section>

      {/* Scrolling Orange Service Ticker Strip (Marquee) */}
      <section
        className="bg-[#F39A35] text-white py-3.5 shadow-sm overflow-hidden marquee-wrapper"
        aria-label="Service routes ticker"
      >
        <div className="animate-marquee">
          {[0, 1, 2, 3].map((dup) => (
            <div
              key={dup}
              className="flex items-center shrink-0 gap-6 px-3 text-xs sm:text-sm font-bold tracking-wide"
              aria-hidden={dup > 0}
            >
              {tickerItems.map((item) => (
                <React.Fragment key={`${dup}-${item.label}`}>
                  <Link
                    to={item.to}
                    tabIndex={dup > 0 ? -1 : undefined}
                    className="hover:underline whitespace-nowrap"
                  >
                    {item.label}
                  </Link>
                  <span className="text-white/80 text-xs" aria-hidden="true">
                    ✦
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Coverage Areas Section */}
      <CoverageAccordion />

      {/* Rides Planned Around Your Journey */}
      <section className="py-20 bg-white border-t border-b border-gray-100" id="services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll intensity="subtle">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                <span className="w-8 h-px bg-[#F39A35]/60" />
                <span>OUR SERVICES</span>
                <span className="w-8 h-px bg-[#F39A35]/60" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-3">
                Rides Planned Around Your Journey
              </h2>
              <p className="text-sm text-gray-500 max-w-xl mx-auto">
                Pick the service that fits your trip. Every ride is booked in advance and confirmed with you.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1 */}
            <RevealOnScroll intensity="strong" delayMs={0}>
              <article className="h-full group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.serviceAirport}
                    alt="Airplane wing over clouds for Jeddah Airport transfer"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                    Airport transfer
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#032F27] mb-2">Jeddah Airport Transfers</h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                    Land at Jeddah and go straight to your hotel in Makkah, Madinah or Jeddah in a private, air-conditioned car.
                  </p>
                  <ul className="text-xs text-gray-600 space-y-2.5 mb-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Pickup from the arrivals area</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Transfers to Makkah, Madinah and Jeddah hotels</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Return rides back to the airport</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <Link
                  to="/airport-transfer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300"
                >
                  <span>Book an airport ride</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>
            </article>
            </RevealOnScroll>

            {/* 2 */}
            <RevealOnScroll intensity="strong" delayMs={80}>
              <article className="h-full group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.serviceIntercity}
                    alt="Masjid Al-Haram Makkah courtyard under clear sky"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                    Between the holy cities
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#032F27] mb-2">
                    Makkah and Madinah Transfers
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                    Travel between Makkah and Madinah in comfort, with space for the whole family and your luggage.
                  </p>
                  <ul className="text-xs text-gray-600 space-y-2.5 mb-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Hotel to hotel, door to door</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Optional route via Badr (extra charges)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Rest stops on request</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <Link
                  to="/intercity"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300"
                >
                  <span>Book an intercity ride</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>
            </article>
            </RevealOnScroll>

            {/* 3 */}
            <RevealOnScroll intensity="strong" delayMs={160}>
              <article className="h-full group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.serviceCityRides}
                    alt="Al-Masjid an-Nabawi in Madinah at twilight"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                    Local rides
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#032F27] mb-2">
                    Hotel, Train Station and City Rides
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                    Short rides inside Makkah, Madinah and Jeddah: hotel to Haram area, train station, airport or anywhere you need to go.
                  </p>
                  <ul className="text-xs text-gray-600 space-y-2.5 mb-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Makkah and Madinah train stations</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Hotel and airport pickups</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Pre-booked, so your driver is ready</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleQuickServiceBook(
                      'custom',
                      'Makkah Haramain Train Station',
                      'Makkah Hotel'
                    )
                  }
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300 cursor-pointer"
                >
                  <span>Book a city ride</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </div>
            </article>
            </RevealOnScroll>

            {/* 4 */}
            <RevealOnScroll intensity="strong" delayMs={0}>
              <article className="h-full group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.serviceZiyarat}
                    alt="Quba Mosque white domes in clear daylight"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                    Ziyarat
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#032F27] mb-2">
                    Makkah and Madinah Ziyarat
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                    Visit the historic places of Makkah and Madinah at your own pace with a driver who waits for you.
                  </p>
                  <ul className="text-xs text-gray-600 space-y-2.5 mb-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Mazarat Makkah and Mazarat Madinah</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Makkah ziyarat with Ji&apos;ranah</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Time to pray and take photos</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <Link
                  to="/ziyarat"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300"
                >
                  <span>Plan your ziyarat</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>
            </article>
            </RevealOnScroll>

            {/* 5 */}
            <RevealOnScroll intensity="strong" delayMs={80}>
              <article className="h-full group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.serviceTaif}
                    alt="Warm sunset over Saudi desert dunes and mountains"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                    Day trip
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#032F27] mb-2">Taif Ziyarat and Back</h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                    A comfortable return trip from your Makkah hotel to Taif and back, with stops planned around you.
                  </p>
                  <ul className="text-xs text-gray-600 space-y-2.5 mb-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Return trip from your Makkah hotel</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Private car, no sharing</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Flexible stops</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <Link
                  to="/ziyarat"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300"
                >
                  <span>Book a Taif trip</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>
            </article>
            </RevealOnScroll>

            {/* 6 */}
            <RevealOnScroll intensity="strong" delayMs={160}>
              <article className="h-full group bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.serviceBadr}
                    alt="Grand mosque entrance facade and twin minarets"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                    Special requests
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#032F27] mb-2">
                    Badr Route and Custom Trips
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                    Going from Makkah to Madinah via Badr, or need a different route? Tell us what you have in mind and we will arrange it.
                  </p>
                  <ul className="text-xs text-gray-600 space-y-2.5 mb-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Makkah to Madinah via Badr</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Extra stops and waiting time</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Fare confirmed before the ride</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleQuickServiceBook(
                      'intercity',
                      'Makkah Hotel',
                      'Madinah Hotel (via Badr)'
                    )
                  }
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300 cursor-pointer"
                >
                  <span>Ask for a custom trip</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </div>
            </article>
            </RevealOnScroll>
          </div>

          <RevealOnScroll intensity="subtle" delayMs={80}>
            <div className="mt-12 text-center">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#F39A35] hover:text-white hover:bg-[#F39A35] border border-[#F39A35]/60 px-6 py-2.5 rounded-full transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>View all routes &amp; services</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Featured Hyundai Staria Section */}
      <section className="py-20 px-4 bg-[#FAFCF8]">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll intensity="subtle">
            <div className="text-center mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                OUR FLEET
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B] mb-3">
                Travel In A Brand New Hyundai Staria
              </h2>
              <p className="text-sm text-gray-500 max-w-xl mx-auto">
                Spacious, quiet and comfortable for families, groups and airport arrivals. Book it for your route today.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="zoom" intensity="strong">
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-md hover:shadow-xl transition-shadow duration-500 border border-gray-100 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Gallery */}
              <div className="lg:col-span-6">
                <div className="group relative bg-gray-50 rounded-2xl overflow-hidden p-4 border border-gray-100 flex items-center justify-center min-h-[260px] sm:min-h-[300px]">
                  <span className="absolute top-4 left-4 bg-emerald-950 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full z-10 shadow-sm">
                    AVAILABLE NOW
                  </span>
                  <SafeImage
                    key={activeStariaPhoto}
                    src={activeStariaPhoto}
                    alt="Brand new white Hyundai Staria private cab"
                    className="w-full h-64 sm:h-72 object-contain animate-panel-in group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

              <div className="grid grid-cols-4 gap-2 mt-3">
                {stariaThumbs.map((thumb, idx) => {
                  const targetIdx = idx + 1;
                  const active = stariaImageIdx === targetIdx;
                  return (
                    <button
                      key={thumb}
                      type="button"
                      onClick={() => setStariaImageIdx(targetIdx)}
                      className={`rounded-lg overflow-hidden h-16 bg-gray-100 cursor-pointer transition border-2 ${
                        active
                          ? 'border-[#064B3B] opacity-100'
                          : 'border-gray-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={thumb}
                        alt={`Hyundai Staria view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              {stariaImageIdx !== 0 && (
                <button
                  type="button"
                  onClick={() => setStariaImageIdx(0)}
                  className="mt-2 text-[11px] font-semibold text-[#064B3B] hover:text-[#F39A35] cursor-pointer"
                >
                  Reset to exterior studio view
                </button>
              )}
            </div>

            {/* Specifications & Actions */}
            <div className="lg:col-span-6 lg:pl-4">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                PREMIUM FAMILY &amp; GROUP CAR
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
                  {staria.name}
                </h3>
                <span className="text-sm font-extrabold text-[#064B3B] tabular-nums">
                  From {formatPrice(staria.startingFareSar)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                {staria.fullDescription}
              </p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-left">
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                    DOORS
                  </span>
                  <span className="text-lg font-extrabold text-[#064B3B] tabular-nums">
                    {staria.doors}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-left">
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                    SEATS
                  </span>
                  <span className="text-lg font-extrabold text-[#064B3B] tabular-nums">
                    {staria.seats}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-left">
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                    LUGGAGE
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#064B3B] truncate block">
                    Spacious boot
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-8 text-xs text-gray-700 font-medium">
                {staria.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleQuickBookVehicle(staria.id)}
                  className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full shadow hover:shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Book Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to={`/fleet/${staria.slug}`}
                  className="border border-gray-300 hover:border-[#064B3B] text-gray-700 hover:text-[#064B3B] font-semibold text-xs sm:text-sm py-3 px-6 rounded-full transition flex items-center gap-2"
                >
                  <span>View Details</span>
                </Link>
                <Link
                  to="/contact"
                  className="border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-[#064B3B] font-semibold text-xs sm:text-sm py-3 px-5 rounded-full transition flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Ask Us</span>
                </Link>
              </div>
            </div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* A Car For Every Group Size */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll intensity="subtle">
            <div className="text-center mb-14">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                MORE CARS
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B] mb-3">
                A Car For Every Group Size
              </h2>
              <p className="text-sm text-gray-500 max-w-xl mx-auto">
                From comfortable sedans to an SUV, a Staria and a Hiace for bigger groups. Pick the vehicle that fits your trip and book it online.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {homeVehicles.map((car, idx) => (
              <RevealOnScroll key={car.id} intensity="strong" delayMs={idx * 80}>
                <div className="h-full group bg-[#FAFDFB] border border-gray-200/90 rounded-2xl p-4 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1.5 hover:border-[#064B3B]/35 transition-all duration-300 ease-out">
                <div>
                  <Link
                    to={`/fleet/${car.slug}`}
                    className="block h-40 rounded-xl bg-gray-50 overflow-hidden mb-4 border border-gray-100"
                  >
                    <SafeImage
                      src={car.images[0]}
                      alt={car.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </Link>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-base text-[#064B3B]">{car.name}</h3>
                    <span className="text-xs font-extrabold text-[#064B3B] tabular-nums">
                      {formatPrice(car.startingFareSar)}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 font-medium mb-4 tabular-nums">
                    Doors {car.doors} &nbsp;•&nbsp; Seats {car.seats} &nbsp;•&nbsp; {car.luggageLabel}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickBookVehicle(car.id)}
                    className="flex-1 text-center bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-3 rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    to={`/fleet/${car.slug}`}
                    className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:border-[#064B3B] hover:text-[#064B3B] transition"
                  >
                    Details
                  </Link>
                </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          <RevealOnScroll intensity="subtle" delayMs={80}>
            <div className="mt-10 text-center">
              <Link
                to="/fleet"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#F39A35] hover:text-white hover:bg-[#F39A35] border border-[#F39A35]/50 px-6 py-2.5 rounded-full transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>View all cars</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Why Sarmad Cabs — Calmer Way to Travel */}
      <section className="py-20 px-4 bg-[#FAFCF8]">
        <RevealOnScroll>
          <div className="max-w-6xl mx-auto bg-[#EBF5F0] rounded-3xl p-6 sm:p-12 border border-emerald-100/80 shadow-sm hover:shadow-xl transition-all duration-500 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="group rounded-2xl overflow-hidden shadow-md h-80 sm:h-96 relative border-4 border-white">
                <SafeImage
                  src={STITCH_IMAGES.masjidHaram}
                  alt="Pilgrims at Masjid Al Haram Kaaba daylight scenic view"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white text-xs">
                  <span className="font-bold">Peace of mind for your holy journey</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                WHY SARMAD CABS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B] mb-3">
                A calmer way to travel between the holy cities
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-8">
                Your trip is already full of plans. Getting from the airport to your hotel, or from Makkah to Madinah, should be the easy part. Here is how we keep it that way.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: <CalendarCheck className="w-4 h-4" />,
                    title: 'Pre-booked and confirmed',
                    desc: 'Route, time and pickup point are confirmed with you before the ride.',
                  },
                  {
                    icon: <Car className="w-4 h-4" />,
                    title: 'A comfortable, modern car',
                    desc: 'A modern car with room for your family and your luggage.',
                  },
                  {
                    icon: <MessageSquare className="w-4 h-4" />,
                    title: 'Easy communication',
                    desc: 'Reach our dispatch desk easily for quick answers and booking updates.',
                  },
                  {
                    icon: <Handshake className="w-4 h-4" />,
                    title: 'Fare agreed first',
                    desc: 'You know the fare before you travel and pay the driver on pickup.',
                  },
                ].map((feat) => (
                  <div
                    key={feat.title}
                    className="group flex items-start gap-3 p-3.5 rounded-2xl bg-white/55 hover:bg-white border border-transparent hover:border-emerald-200 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-100/90 group-hover:bg-[#064B3B] text-[#064B3B] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-300">
                      {feat.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-[#064B3B] mb-1">
                        {feat.title}
                      </h4>
                      <p className="text-[11px] text-gray-600 leading-normal">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* Four Simple Steps To Your Ride */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="text-center mb-14">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                HOW IT WORKS
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B] mb-3">
                Four simple steps to your ride
              </h2>
              <p className="text-sm text-gray-500 max-w-xl mx-auto">
                From choosing your route to stepping into the car, here is how booking works.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01',
                title: 'Choose your route',
                desc: 'Choose your car and select your route, for example Jeddah Airport to Makkah Hotel.',
              },
              {
                num: '02',
                title: 'Add your trip details',
                desc: 'Tell us the pickup date, time and place, the number of passengers and your luggage.',
              },
              {
                num: '03',
                title: 'Confirm your booking',
                desc: 'Proceed directly or bundle rides in your cart and confirm your booking summary.',
              },
              {
                num: '04',
                title: 'Enjoy your ride',
                desc: 'Your driver is ready at the agreed time. Pay on pickup and travel in comfort.',
              },
            ].map((step, i) => (
              <RevealOnScroll key={step.num} intensity="strong" delayMs={i * 90}>
                <div className="group h-full border border-gray-200/90 rounded-2xl p-6 bg-[#FAFDFB] flex flex-col justify-between hover:border-[#F39A35] hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
                  <div>
                    <span className="text-4xl font-extrabold text-orange-400/75 group-hover:text-[#F39A35] group-hover:scale-105 inline-block transition-all duration-300 mb-3 font-serif">
                      {step.num}
                    </span>
                    <h3 className="text-base font-bold text-[#064B3B] mb-2">{step.title}</h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* About Sarmad Cabs — Taxi Service Built Around Pilgrims */}
      <section className="py-20 px-4 bg-[#FAFCF8] border-t border-gray-100" id="about">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
            <RevealOnScroll direction="left" className="lg:col-span-7">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                ABOUT SARMAD CABS
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B] mb-4">
                Taxi service built around pilgrims and visitors
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
                Sarmad Cabs provides taxi and transfer service for Jeddah Airport, Makkah, Madinah and Taif, as well as ziyarat trips to Makkah, Madinah, Taif and Badr.
              </p>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                We keep things simple: you choose a route, tell us your trip details and we confirm everything with you. Your driver and your car are ready when you are.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gray-700 font-medium mb-6">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Jeddah Airport pickups</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Makkah and Madinah transfers</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Taif and Badr ziyarat</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Hotel and train station rides</span>
                </div>
              </div>

              <Link
                to="/about"
                className="group inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] hover:text-[#F39A35] transition"
              >
                <span>More about us</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
              </Link>
            </RevealOnScroll>

            <RevealOnScroll direction="right" className="lg:col-span-5">
              <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl h-72 sm:h-80 border-4 border-white transition-all duration-300">
                <SafeImage
                  src={STITCH_IMAGES.masjidNabawi}
                  alt="Prophet's Mosque Al-Masjid an-Nabawi white umbrellas and minarets in clear daylight"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
            </RevealOnScroll>
          </div>

          {/* Vision & Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <RevealOnScroll delayMs={60}>
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-emerald-200 transition-all duration-300 h-full">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                  OUR VISION
                </span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  To become a trusted name for taxi and transfer service between Jeddah, Makkah and Madinah, known for comfort, honesty and care for every passenger.
                </p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delayMs={140}>
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-emerald-200 transition-all duration-300 h-full">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                  OUR MISSION
                </span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  To make every ride smooth: clear booking, a clean and comfortable car, a professional driver and friendly support from the first message to the last kilometre.
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Passenger Reviews Carousel */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                  REVIEWS
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B]">
                  What Our Passengers Say
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 tabular-nums">
                  {String(safeReviewIdx + 1).padStart(2, '0')} /{' '}
                  {String(testimonials.length || 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={prevReview}
                  aria-label="Previous Review"
                  className="w-9 h-9 rounded-full border border-gray-200 hover:border-[#064B3B] hover:bg-[#064B3B] hover:text-white flex items-center justify-center text-gray-600 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextReview}
                  aria-label="Next Review"
                  className="w-9 h-9 rounded-full border border-gray-200 hover:border-[#064B3B] hover:bg-[#064B3B] hover:text-white flex items-center justify-center text-gray-600 transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </RevealOnScroll>

          {currentReview && (
            <RevealOnScroll intensity="strong" delayMs={80}>
              <div
                key={currentReview.id}
                className="animate-panel-in group bg-[#FAF8EF] rounded-3xl p-6 sm:p-10 border border-amber-100/60 shadow-sm hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden shadow-sm h-72 sm:h-80 relative border border-white">
                    <SafeImage
                      src={currentReview.image}
                      alt={currentReview.tripTag}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F39A35]" />
                      <span>{currentReview.tripTag}</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 relative">
                  <div className="text-[#F39A35]/30 text-6xl absolute -top-6 right-0 font-serif select-none">
                    “
                  </div>
                  <div className="flex items-center gap-1 text-[#F39A35] mb-4">
                    {Array.from({ length: currentReview.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#F39A35]" />
                    ))}
                  </div>
                  <blockquote className="text-base sm:text-xl font-bold text-[#064B3B] leading-relaxed mb-6">
                    &ldquo;{currentReview.quote}&rdquo;
                  </blockquote>
                  <div>
                    <h4 className="font-bold text-sm text-[#064B3B]">{currentReview.name}</h4>
                    <p className="text-xs text-gray-500 font-medium">{currentReview.tripTag}</p>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 bg-[#FAFCF8] border-t border-gray-100">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealOnScroll direction="left" intensity="normal" className="lg:col-span-4">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
              FAQS
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B] mb-3">
              Questions Our Passengers Ask
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
              Can&apos;t find your answer? Browse our full FAQ library or reach out to our support team.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/faq"
                className="group inline-flex items-center gap-2 bg-[#064B3B] hover:bg-[#032F27] text-white text-xs font-bold py-2.5 px-5 rounded-full shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <span>View All FAQs</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-gray-300 hover:border-[#064B3B] text-gray-700 hover:text-[#064B3B] text-xs font-bold py-2.5 px-5 rounded-full transition-all duration-200 hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Contact Support</span>
              </Link>
            </div>
          </RevealOnScroll>

          <div className="lg:col-span-8">
            <FaqAccordion items={faqs.slice(0, 8)} defaultOpenId={faqs[0]?.id} />
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <CtaBanner />
    </div>
  );
};
