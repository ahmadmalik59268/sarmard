import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { STITCH_IMAGES } from '../data/images';

interface CoverageItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  to: string;
}

const COVERAGE_ITEMS: CoverageItem[] = [
  {
    id: 'jeddah-airport',
    title: 'Jeddah Airport',
    subtitle: 'Pre-booked pickups from the arrivals area',
    image: STITCH_IMAGES.coverageJeddahAirport,
    to: '/airport-transfer',
  },
  {
    id: 'makkah',
    title: 'Makkah',
    subtitle: 'Hotel to Haram, clock tower transfers, Ziyarat and train rides',
    image: STITCH_IMAGES.coverageMakkah,
    to: '/destinations',
  },
  {
    id: 'madinah',
    title: 'Madinah',
    subtitle: "Prophet's Mosque hotel pickups, airport transfers and Ziyarat",
    image: STITCH_IMAGES.coverageMadinah,
    to: '/destinations',
  },
  {
    id: 'jeddah-city',
    title: 'Jeddah City',
    subtitle: 'Corniche, downtown hotels and Haramain high-speed rail',
    image: STITCH_IMAGES.coverageJeddahCity,
    to: '/destinations',
  },
  {
    id: 'taif-badr',
    title: 'Taif and Badr',
    subtitle: 'Highland mountain trips and historic valley tours',
    image: STITCH_IMAGES.coverageTaifBadr,
    to: '/ziyarat',
  },
];

export const CoverageAccordion: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('jeddah-airport');

  return (
    <section className="py-20 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
          WHERE WE TAKE YOU
        </p>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B] mb-3">
          Our Coverage Areas
        </h2>
        <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto font-normal">
          Airport pickups, city rides and holy-city transfers across Jeddah, Makkah, Madinah, Taif and Badr.
        </p>
      </div>

      {/* Desktop & Tablet Expanding Accordion Grid */}
      <div className="hidden md:flex items-stretch gap-3 h-[420px]">
        {COVERAGE_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <div
              key={item.id}
              onMouseEnter={() => setActiveId(item.id)}
              onClick={() => setActiveId(item.id)}
              className={`relative rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500 ease-in-out group flex flex-col justify-end p-6 ${
                isActive
                  ? 'flex-[3.8] bg-neutral-950 border-2 border-[#F39A35] ring-4 ring-[#F39A35]/25 shadow-2xl shadow-[#F39A35]/20'
                  : 'flex-[0.75] bg-neutral-900 border border-white/20 hover:border-[#F39A35] hover:shadow-xl hover:shadow-[#F39A35]/15'
              }`}
            >
              <SafeImage
                src={item.image}
                alt={item.title}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out ${
                  isActive ? 'scale-105 opacity-100' : 'scale-100 group-hover:scale-105 opacity-80 group-hover:opacity-95'
                }`}
              />
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-black/90 via-black/35 to-transparent'
                    : 'bg-gradient-to-t from-black/85 via-black/45 to-transparent group-hover:via-black/30'
                }`}
              />

              {/* Inactive state: Vertical rotated title positioned at bottom with yellow highlight on hover */}
              <div
                className={`absolute inset-0 p-6 flex flex-col justify-end transition-opacity duration-300 ${
                  isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className="transform -rotate-90 origin-bottom-left mb-4 whitespace-nowrap">
                  <span className="text-white group-hover:text-[#F39A35] font-extrabold text-lg tracking-wide drop-shadow-md transition-colors duration-300">
                    {item.title}
                  </span>
                </div>
              </div>

              {/* Active state: Left info + Right "Book a ride" button that turns yellow on hover */}
              <div
                className={`relative z-10 w-full transition-all duration-500 transform ${
                  isActive
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
              >
                <div className="flex items-end justify-between gap-4 w-full">
                  <div className="space-y-1.5 max-w-lg">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#F39A35] shrink-0 drop-shadow-sm" />
                      <h3 className="font-extrabold text-2xl sm:text-3xl text-white tracking-tight drop-shadow-md">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-100 font-normal leading-relaxed pl-7 drop-shadow-sm">
                      {item.subtitle}
                    </p>
                  </div>

                  <Link
                    to={item.to}
                    className="shrink-0 bg-white hover:bg-[#F39A35] text-gray-900 hover:text-white border border-white hover:border-[#F39A35] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-1.5 hover:scale-105 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Book a ride</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Stacked Accordion / Touch View */}
      <div className="md:hidden space-y-4">
        {COVERAGE_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className={`relative rounded-2xl overflow-hidden shadow-md transition-all duration-300 flex flex-col justify-end p-5 ${
                isActive
                  ? 'min-h-[280px] bg-neutral-950 border-2 border-[#F39A35] ring-2 ring-[#F39A35]/30'
                  : 'min-h-[130px] bg-neutral-900 border border-gray-700/60 hover:border-[#F39A35]'
              }`}
            >
              <SafeImage
                src={item.image}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              <div className="relative z-10 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-[#F39A35]" />
                  <h3 className="font-extrabold text-xl">{item.title}</h3>
                </div>
                {isActive ? (
                  <div className="mt-2 space-y-3">
                    <p className="text-xs text-gray-100 leading-relaxed">{item.subtitle}</p>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-2 text-xs font-bold bg-white hover:bg-[#F39A35] text-gray-900 hover:text-white px-4 py-2 rounded-full shadow transition-all duration-300"
                    >
                      <span>Book a ride</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <p className="text-[11px] text-[#F39A35] font-semibold">Tap to view details</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
