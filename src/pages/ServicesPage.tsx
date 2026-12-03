import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CarFront,
  Check,
  CheckCircle2,
  MessageCircle,
  Wallet,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';
import { ServiceType } from '../types';

export const ServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const { startDirectBooking } = useApp();

  const handleBookPreset = (
    serviceType: ServiceType,
    pickupLocation: string,
    dropoffLocation: string
  ) => {
    startDirectBooking({ serviceType, pickupLocation, dropoffLocation }, 2);
    navigate('/booking');
  };

  const zigzagSections = [
    {
      kicker: 'AIRPORT TRANSFERS',
      title: 'Jeddah Airport pickups and drop-offs',
      paragraphs: [
        'Arriving at Jeddah Airport after a long flight? Your driver is ready for your pickup and takes you straight to your hotel in Makkah, Madinah or Jeddah. Leaving the Kingdom? We will take you back to the airport on time.',
        'We also arrange rides between Madinah Airport and your hotel in Madinah or Makkah, and from Taif Airport to Makkah.',
      ],
      bullets: [
        'Jeddah Airport to Makkah or Madinah hotel',
        'Jeddah Airport to Jeddah city',
        'Madinah Airport to Madinah or Makkah hotel',
        'Taif Airport to Makkah hotel',
      ],
      image: STITCH_IMAGES.serviceAirport,
      alt: 'Airplane wing above clouds for Jeddah Airport transfer',
      imageSide: 'right' as const,
      action: () =>
        handleBookPreset(
          'airport',
          "King Abdulaziz Int'l Airport (JED) — Terminal 1",
          'Makkah Hotel (Haram Area / Clock Tower)'
        ),
    },
    {
      kicker: 'BETWEEN THE HOLY CITIES',
      title: 'Makkah and Madinah transfers',
      paragraphs: [
        'Travel between Makkah and Madinah in a spacious private car with a professional driver. There is room for your family and luggage, and the ride is private, so you travel at your own pace.',
        'Want to see Badr on the way? Choose the Makkah to Madinah route via Badr. Extra charges apply for this route and we confirm them before you travel.',
      ],
      bullets: [
        'Makkah Hotel to Madinah Hotel',
        'Madinah Hotel to Makkah Hotel',
        'Makkah to Madinah via Badr',
        'Rest stops on request',
      ],
      image: STITCH_IMAGES.serviceIntercity,
      alt: 'Masjid Al-Haram in Makkah under clear sky',
      imageSide: 'left' as const,
      action: () => handleBookPreset('intercity', 'Makkah Hotel', 'Madinah Hotel'),
    },
    {
      kicker: 'LOCAL RIDES',
      title: 'Hotel, train station and city rides',
      paragraphs: [
        'Short rides are easier when they are planned. Book your pickup from your hotel to the train station or the other way round, in Makkah or Madinah, and your driver will be waiting.',
      ],
      bullets: [
        'Makkah Hotel to Makkah Train Station',
        'Makkah Train Station to Makkah Hotel',
        'Madinah Hotel to Madinah Train Station',
        'Madinah Train Station to Madinah Hotel',
      ],
      image: STITCH_IMAGES.serviceCityRides,
      alt: 'Al-Masjid an-Nabawi in Madinah at twilight',
      imageSide: 'right' as const,
      action: () =>
        handleBookPreset('custom', 'Makkah Hotel', 'Makkah Haramain Train Station'),
    },
    {
      kicker: 'ZIYARAT',
      title: 'Makkah, Madinah and Taif ziyarat',
      paragraphs: [
        'Visit the historic places at your own pace. Your driver waits while you pray, learn and take photos, then takes you to the next stop.',
      ],
      bullets: [
        'Makkah Ziyarat (Mazarat Makkah)',
        "Makkah Ziyarat with Ji'ranah",
        'Madinah Ziyarat (Mazarat Madinah)',
        'Makkah Hotel to Taif Ziyarat and back',
      ],
      image: STITCH_IMAGES.serviceZiyarat,
      alt: 'Quba Mosque white domes in daylight',
      imageSide: 'left' as const,
      action: () => navigate('/ziyarat'),
    },
  ];

  const serviceCards = [
    {
      badge: 'Airport transfer',
      title: 'Jeddah Airport Transfers',
      image: STITCH_IMAGES.serviceAirport,
      alt: 'Airplane wing above clouds for Jeddah Airport pickup',
      desc: 'Land at Jeddah and go straight to your hotel in Makkah, Madinah or Jeddah in a private, air-conditioned car.',
      bullets: [
        'Pickup from the arrivals area',
        'Transfers to Makkah, Madinah and Jeddah hotels',
        'Return rides back to the airport',
      ],
      cta: 'Book an airport ride',
      action: () =>
        handleBookPreset(
          'airport',
          "King Abdulaziz Int'l Airport (JED) — Terminal 1",
          'Makkah Hotel (Haram Area / Clock Tower)'
        ),
    },
    {
      badge: 'Between the holy cities',
      title: 'Makkah and Madinah Transfers',
      image: STITCH_IMAGES.serviceIntercity,
      alt: 'Masjid Al-Haram in Makkah under clear sky',
      desc: 'Travel between Makkah and Madinah in comfort, with space for the whole family and your luggage.',
      bullets: [
        'Hotel to hotel, door to door',
        'Optional route via Badr (extra charges)',
        'Rest stops on request',
      ],
      cta: 'Book an intercity ride',
      action: () => handleBookPreset('intercity', 'Makkah Hotel', 'Madinah Hotel'),
    },
    {
      badge: 'Local rides',
      title: 'Hotel, Train Station and City Rides',
      image: STITCH_IMAGES.serviceCityRides,
      alt: 'Al-Masjid an-Nabawi in Madinah at twilight',
      desc: 'Short rides inside Makkah, Madinah and Jeddah: hotel to Haram area, train station, airport or anywhere you need to go.',
      bullets: [
        'Makkah and Madinah train stations',
        'Hotel and airport pickups',
        'Pre-booked, so your driver is ready',
      ],
      cta: 'Book a city ride',
      action: () =>
        handleBookPreset('custom', 'Makkah Haramain Train Station', 'Makkah Hotel'),
    },
    {
      badge: 'Ziyarat',
      title: 'Makkah and Madinah Ziyarat',
      image: STITCH_IMAGES.serviceZiyarat,
      alt: 'Quba Mosque white domes under clear blue sky',
      desc: 'Visit the historic places of Makkah and Madinah at your own pace with a driver who waits for you.',
      bullets: [
        'Mazarat Makkah and Mazarat Madinah',
        "Makkah ziyarat with Ji'ranah",
        'Time to pray and take photos',
      ],
      cta: 'Plan your ziyarat',
      action: () => navigate('/ziyarat'),
    },
    {
      badge: 'Day trip',
      title: 'Taif Ziyarat and Back',
      image: STITCH_IMAGES.serviceTaif,
      alt: 'Warm golden sunset over desert dunes near Taif',
      desc: 'A comfortable return trip from your Makkah hotel to Taif and back, with stops planned around you.',
      bullets: [
        'Return trip from your Makkah hotel',
        'Private car, no sharing',
        'Flexible stops',
      ],
      cta: 'Book a Taif trip',
      action: () => navigate('/ziyarat'),
    },
    {
      badge: 'Special requests',
      title: 'Badr Route and Custom Trips',
      image: STITCH_IMAGES.serviceBadr,
      alt: 'Grand mosque entrance arches and twin minarets',
      desc: 'Going from Makkah to Madinah via Badr, or need a different route? Tell us what you have in mind and we will arrange it.',
      bullets: [
        'Makkah to Madinah via Badr',
        'Extra stops and waiting time',
        'Fare confirmed before the ride',
      ],
      cta: 'Ask for a custom trip',
      action: () =>
        handleBookPreset('intercity', 'Makkah Hotel', 'Madinah Hotel (via Badr)'),
    },
  ];

  const includedCards = [
    {
      icon: <CarFront className="w-4 h-4 text-[#F39A35]" />,
      title: 'Private car and driver',
      desc: 'Your own car and driver. No sharing.',
    },
    {
      icon: <CalendarCheck className="w-4 h-4 text-[#F39A35]" />,
      title: 'Pre-booked pickup',
      desc: 'Your driver is ready at the time you choose.',
    },
    {
      icon: <MessageCircle className="w-4 h-4 text-[#F39A35]" />,
      title: 'WhatsApp confirmation',
      desc: 'Fare and details confirmed before you travel.',
    },
    {
      icon: <Wallet className="w-4 h-4 text-[#F39A35]" />,
      title: 'Pay on pickup',
      desc: 'No online payment needed.',
    },
  ];

  return (
    <div className="bg-[#FAFCF8]">
      {/* Dark Emerald Blurred Mosque Hero Banner */}
      <section className="relative overflow-hidden bg-[#052F25] text-white py-16 sm:py-24 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <SafeImage
            src={STITCH_IMAGES.masjidHaram}
            alt=""
            className="w-full h-full object-cover opacity-35 blur-[2px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#032F27]/95 via-[#064B3B]/75 to-[#032F27]/75" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="animate-hero-in text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#F39A35] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F39A35]">Services</span>
          </div>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-white mb-3">
            Our Services
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
            Private taxi service for airport pickups, transfers between the holy cities, local rides and ziyarat trips.
          </p>
        </div>
      </section>

      {/* WHAT WE OFFER — Zigzag Feature Splits */}
      <section className="py-16 sm:py-20 px-4 max-w-6xl mx-auto">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
              WHAT WE OFFER
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-3">
              Transport for every step of your trip
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto">
              Choose the service you need. All rides are private, booked in advance and confirmed with you on WhatsApp.
            </p>
          </div>
        </RevealOnScroll>

        <div className="space-y-16 sm:space-y-24">
          {zigzagSections.map((sec) => {
            const textBlock = (
              <RevealOnScroll
                direction={sec.imageSide === 'right' ? 'left' : 'right'}
                className="lg:col-span-6"
              >
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-2">
                  {sec.kicker}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#032F27] mb-4 leading-tight">
                  {sec.title}
                </h3>
                <div className="space-y-3 mb-6">
                  {sec.paragraphs.map((p) => (
                    <p key={p} className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 mb-7 text-xs text-gray-700 font-medium">
                  {sec.bullets.map((b) => (
                    <div key={b} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 text-[#F39A35]" />
                      </span>
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={sec.action}
                  className="group bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Book this ride</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </RevealOnScroll>
            );

            const imageBlock = (
              <RevealOnScroll
                direction={sec.imageSide === 'right' ? 'right' : 'left'}
                className="lg:col-span-6"
              >
                <div className="group rounded-2xl overflow-hidden shadow-md hover:shadow-2xl border border-gray-100 h-64 sm:h-72 transition-all duration-300">
                  <SafeImage
                    src={sec.image}
                    alt={sec.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
              </RevealOnScroll>
            );

            return (
              <div
                key={sec.title}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {sec.imageSide === 'left' ? (
                  <>
                    {imageBlock}
                    {textBlock}
                  </>
                ) : (
                  <>
                    {textBlock}
                    {imageBlock}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ALL SERVICES — 6-Card Grid */}
      <section className="py-16 sm:py-20 px-4 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll>
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                <span className="w-8 h-px bg-[#F39A35]/60" />
                <span>ALL SERVICES</span>
                <span className="w-8 h-px bg-[#F39A35]/60" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-2">
                Choose your ride
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Every service can be booked online. Select your route on the Book A Ride page.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviceCards.map((card, idx) => (
              <RevealOnScroll key={card.title} delayMs={(idx % 3) * 70}>
                <article className="group h-full bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-2 hover:border-[#064B3B]/35 transition-all duration-300 ease-out flex flex-col justify-between">
                  <div>
                    <div className="relative h-48 w-full overflow-hidden">
                      <SafeImage
                        src={card.image}
                        alt={card.alt}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white font-semibold text-[11px] px-3 py-1 rounded-full shadow-sm transition-colors duration-300">
                        {card.badge}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-base sm:text-lg font-bold text-[#032F27] mb-2">
                        {card.title}
                      </h3>
                      <p className="text-xs text-gray-600 leading-relaxed mb-4 pb-4 border-b border-gray-100">
                        {card.desc}
                      </p>
                      <ul className="text-xs text-gray-600 space-y-2 mb-2">
                        {card.bullets.map((b) => (
                          <li key={b} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={card.action}
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] border border-[#064B3B] group-hover:bg-[#064B3B] group-hover:text-white px-5 py-2.5 rounded-full transition-all duration-300 cursor-pointer"
                    >
                      <span>{card.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                    </button>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* INCLUDED WITH EVERY RIDE — 4 Cards */}
      <section className="py-16 px-4 bg-[#FAFCF8] border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll>
            <div className="text-center mb-10">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
                INCLUDED WITH EVERY RIDE
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#032F27]">
                What you can expect
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {includedCards.map((item, idx) => (
              <RevealOnScroll key={item.title} delayMs={idx * 60}>
                <div className="group h-full bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs hover:shadow-lg hover:-translate-y-1.5 hover:border-[#F39A35]/40 transition-all duration-300">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 group-hover:bg-[#F39A35]/15 flex items-center justify-center mb-4 transition-colors">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#032F27] mb-1.5">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Need a ride that is not listed?"
        subtitle="Choose Other route when you book, or message us. We will arrange it and confirm the fare first."
      />
    </div>
  );
};
