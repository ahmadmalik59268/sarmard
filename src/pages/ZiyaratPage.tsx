import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';

export const ZiyaratPage: React.FC = () => {
  const navigate = useNavigate();
  const { startDirectBooking, ziyaratPackages } = useApp();

  const handleBookZiyarat = (
    pkgId: string,
    pickupLocation: string,
    dropoffLocation: string,
    baseFareSar: number
  ) => {
    startDirectBooking(
      {
        serviceType: 'ziyarat',
        pickupLocation,
        dropoffLocation,
        ziyaratPackageId: pkgId,
        customBaseFareSar: baseFareSar,
      },
      2
    );
    navigate('/booking');
  };

  const featuredZigzag = [
    {
      pkgId: 'makkah-ziyarat',
      kicker: 'MAKKAH',
      title: 'Makkah ziyarat (Mazarat Makkah)',
      description:
        "Explore the historic sites around Makkah in comfort. Places visitors often ask for include Jabal al-Noor (Cave Hira), Jabal Thawr, Arafat, Muzdalifah and Mina. You can also choose the Makkah ziyarat with Ji'ranah.",
      bullets: [
        'Private car with driver',
        'Time at each stop',
        'Hotel pickup and drop-off',
        "Ji'ranah option available",
      ],
      image: STITCH_IMAGES.serviceIntercity,
      alt: 'Masjid Al Haram courtyard in Makkah',
      imageSide: 'right' as const,
      pickup: 'Makkah Hotel Lobby',
      dropoff: 'Makkah Ziyarat (Mazarat Makkah)',
      baseFareSar: 250,
    },
    {
      pkgId: 'madinah-ziyarat',
      kicker: 'MADINAH',
      title: 'Madinah ziyarat (Mazarat Madinah)',
      description:
        'See the blessed places of Madinah at a relaxed pace. Common stops include Masjid Quba, Masjid al-Qiblatain, the Uhud area and the Khandaq (Trench) mosques. Let us know your list and we will follow it.',
      bullets: [
        'Masjid Quba and Qiblatain',
        'Uhud area and Khandaq',
        'Waiting time while you pray',
        'Hotel pickup and drop-off',
      ],
      image: STITCH_IMAGES.serviceCityRides,
      alt: 'Al-Masjid an-Nabawi in Madinah at twilight',
      imageSide: 'left' as const,
      pickup: 'Madinah Hotel Lobby',
      dropoff: 'Madinah Ziyarat (Mazarat Madinah)',
      baseFareSar: 220,
    },
    {
      pkgId: 'taif-ziyarat',
      kicker: 'TAIF',
      title: 'Taif ziyarat and back',
      description:
        'A return trip from your Makkah hotel to Taif, with stops planned around your interests. Taif is known for its cooler mountain air, historic mosques and gardens.',
      bullets: [
        'Return trip from Makkah hotel',
        'Flexible stops',
        'Private, no sharing',
        'Fare confirmed before the ride',
      ],
      image: STITCH_IMAGES.serviceTaif,
      alt: 'Warm golden sunset dunes near Taif mountains',
      imageSide: 'right' as const,
      pickup: 'Makkah Hotel Lobby',
      dropoff: 'Taif Ziyarat and Back',
      baseFareSar: 380,
    },
    {
      pkgId: 'badr-route',
      kicker: 'BADR',
      title: 'Makkah to Madinah via Badr',
      description:
        'Travelling between Makkah and Madinah? Break the journey at Badr, the site of the historic Battle of Badr. This route takes longer than the direct drive, so extra charges apply. We confirm the fare and timing with you first.',
      bullets: [
        'Route via Badr',
        'Extra charges apply',
        'Rest and prayer stops',
        'Makkah to Madinah, door to door',
      ],
      image: STITCH_IMAGES.serviceBadr,
      alt: 'Grand mosque arches and twin minarets along Badr route',
      imageSide: 'left' as const,
      pickup: 'Makkah Hotel',
      dropoff: 'Madinah Hotel (via Badr)',
      baseFareSar: 580,
    },
  ];

  // Any custom Ziyarat packages created from /admin appear cleanly below
  const extraPackages = ziyaratPackages.filter(
    (p) => !['makkah-ziyarat', 'madinah-ziyarat', 'taif-ziyarat', 'badr-route'].includes(p.id)
  );

  return (
    <div className="bg-[#FAFCF8]">
      {/* Dark Emerald Blurred Mosque Hero Banner */}
      <section className="relative overflow-hidden bg-[#052F25] text-white py-16 sm:py-24 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <SafeImage
            src={STITCH_IMAGES.serviceZiyarat}
            alt=""
            className="w-full h-full object-cover opacity-40 blur-[2px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#032F27]/95 via-[#064B3B]/75 to-[#032F27]/75" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="animate-hero-in text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#F39A35] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F39A35]">Ziyarat Tours</span>
          </div>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-white mb-3">
            Ziyarat Tours
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
            Visit the historic places of Makkah, Madinah, Taif and Badr with a private car and a driver who waits for you.
          </p>
        </div>
      </section>

      {/* PLAN YOUR ZIYARAT — Alternating Zigzag Splits */}
      <section className="py-16 sm:py-20 px-4 max-w-6xl mx-auto">
        <RevealOnScroll>
          <div className="text-center mb-16">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
              PLAN YOUR ZIYARAT
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-3">
              Take your time at every stop
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
              Your ziyarat should never feel rushed. Tell us which places you want to visit and we will plan the trip around you. Stops and timings are flexible.
            </p>
          </div>
        </RevealOnScroll>

        <div className="space-y-16 sm:space-y-24">
          {featuredZigzag.map((sec) => {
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
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                  {sec.description}
                </p>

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
                  onClick={() =>
                    handleBookZiyarat(sec.pkgId, sec.pickup, sec.dropoff, sec.baseFareSar)
                  }
                  className="group bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Book this trip</span>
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

          {extraPackages.map((pkg, idx) => (
            <RevealOnScroll key={pkg.id} delayMs={idx * 60}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-6 border-t border-gray-200/70">
                <div className="lg:col-span-6">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-2">
                    {pkg.region}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#032F27] mb-4">
                    {pkg.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                    {pkg.description}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleBookZiyarat(pkg.id, `${pkg.region} Hotel`, pkg.title, pkg.baseFareSar)
                    }
                    className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-3 px-6 rounded-full shadow-md transition inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Book this trip</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="lg:col-span-6">
                  <div className="group rounded-2xl overflow-hidden shadow-md h-64 sm:h-72 border border-gray-100">
                    <SafeImage
                      src={pkg.image}
                      alt={pkg.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <CtaBanner
        title="Plan your ziyarat with us"
        subtitle="Share the places you would like to visit and your preferred date. We will confirm the trip on WhatsApp."
      />
    </div>
  );
};
