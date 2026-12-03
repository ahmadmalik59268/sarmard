import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  Handshake,
  MessageSquare,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { STITCH_IMAGES } from '../data/images';

export const AboutPage: React.FC = () => {
  return (
    <div>
      {/* Dark Emerald Blurred Hero Banner */}
      <section className="relative overflow-hidden bg-[#052F25] text-white py-16 sm:py-20 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <SafeImage
            src={STITCH_IMAGES.masjidNabawi}
            alt=""
            className="w-full h-full object-cover opacity-35 blur-[2px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#032F27]/95 via-[#064B3B]/80 to-[#032F27]/75" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="animate-hero-in text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#F39A35] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F39A35]">About Us</span>
          </div>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-white mb-3 text-balance">
            About Sarmad Cabs
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-200 max-w-2xl leading-relaxed">
            Private taxi and transfer service built around pilgrims and visitors across Jeddah Airport, Makkah, Madinah, Taif, and Badr.
          </p>
        </div>
      </section>

      {/* Main Intro Split */}
      <section className="bg-gradient-to-b from-[#F4F8F5] to-[#FAFCF8] pt-14 pb-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <RevealOnScroll direction="left" className="lg:col-span-7">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-2">
              ABOUT SARMAD CABS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#064B3B] leading-tight mb-5 text-balance">
              Taxi Service Built Around <span className="text-[#F39A35]">Pilgrims &amp; Visitors</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4">
              Sarmad Cabs provides private taxi and transfer service for Jeddah Airport, Makkah, Madinah, Taif, and Badr—designed around the pace, dignity, and comfort of guests visiting the Two Holy Cities.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              Whether you are landing after an international flight with elderly family members or planning an unhurried Ziyarat morning, we keep booking straightforward: transparent fares agreed upfront, modern air-conditioned vehicles, and punctual drivers ready when you are.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/booking"
                className="group bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full shadow hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2"
              >
                <span>Book a Ride</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/fleet"
                className="border border-gray-300 hover:border-[#064B3B] hover:bg-[#064B3B] text-gray-700 hover:text-white font-semibold text-xs sm:text-sm py-3 px-6 rounded-full transition-all duration-200"
              >
                Explore Our Fleet
              </Link>
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="right" className="lg:col-span-5">
            <div className="group rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl border-4 border-white h-72 sm:h-96 transition-all duration-300">
              <SafeImage
                src={STITCH_IMAGES.masjidNabawi}
                alt="Prophet's Mosque Al-Masjid an-Nabawi in clear daylight"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <RevealOnScroll delayMs={60}>
            <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-emerald-200 transition-all duration-300 h-full">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-2">
                OUR MISSION
              </span>
              <h2 className="text-xl font-extrabold text-[#064B3B] mb-3">
                Smooth, Respectful Travel Every Kilometer
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                To make every ride smooth: clear online booking, a clean and comfortable modern car, a professional chauffeur familiar with every Haram hotel zone, and responsive support from arrival to departure.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={140}>
            <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-emerald-200 transition-all duration-300 h-full">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-2">
                OUR VISION
              </span>
              <h2 className="text-xl font-extrabold text-[#064B3B] mb-3">
                The Trusted Mobility Partner in the Hijaz
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                To become the most trusted private transfer and Ziyarat service connecting Jeddah, Makkah, and Madinah—known for reliability, transparent fares, and genuine care for every pilgrim and traveler.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 px-4 bg-[#EBF5F0]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <RevealOnScroll direction="left" className="lg:col-span-5">
            <div className="group rounded-3xl overflow-hidden shadow-md hover:shadow-2xl h-80 border-4 border-white transition-all duration-300">
              <SafeImage
                src={STITCH_IMAGES.masjidHaram}
                alt="Masjid Al Haram courtyard in daylight"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="right" className="lg:col-span-7">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
              WHY CHOOSE US
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B] mb-6">
              Designed for Peace of Mind
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  icon: <CalendarCheck className="w-4 h-4" />,
                  title: 'Pre-booked & Confirmed',
                  desc: 'Pickup point, flight details, and vehicle are scheduled ahead of arrival.',
                },
                {
                  icon: <Car className="w-4 h-4" />,
                  title: 'Modern Fleet Choices',
                  desc: 'From 4-seat sedans to 7-seat Starias, Yukons, 11-seat Hiaces, and 22-seat coaches.',
                },
                {
                  icon: <MessageSquare className="w-4 h-4" />,
                  title: 'Clear Communication',
                  desc: 'Direct coordination for pickup gates, hotel lobbies, and Miqat stops.',
                },
                {
                  icon: <Handshake className="w-4 h-4" />,
                  title: 'Fair Upfront Pricing',
                  desc: 'No hidden meters or surge surprises—your fare is confirmed before travel.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group bg-white rounded-2xl p-5 border border-emerald-100 hover:border-[#064B3B]/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="w-9 h-9 rounded-full bg-[#EBF5F0] group-hover:bg-[#064B3B] text-[#064B3B] group-hover:text-white flex items-center justify-center mb-3 transition-colors duration-300">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#064B3B] mb-1">{item.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Our Transportation Services Overview */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <RevealOnScroll>
          <div className="text-center mb-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
              WHAT WE OFFER
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
              Complete Western Region Coverage
            </h2>
          </div>
        </RevealOnScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { title: 'Airport Transfers', to: '/airport-transfer', desc: '24/7 pickups at JED Terminal 1, North, Hajj & MED Airports.' },
            { title: 'Makkah & Madinah Intercity', to: '/intercity', desc: 'Comfortable door-to-door highway rides between holy cities.' },
            { title: 'Guided Ziyarat Tours', to: '/ziyarat', desc: 'Unhurried tours in Makkah, Madinah, Taif, and Badr.' },
            { title: 'Private Family Cars', to: '/fleet', desc: 'Hyundai Staria, GMC Yukon, and sedans with private chauffeurs.' },
            { title: 'Group Vans & Coaches', to: '/fleet', desc: 'Toyota Hiace & Coaster mini-buses for extended families & groups.' },
            { title: 'Train Station Transfers', to: '/intercity', desc: 'Punctual Haramain High-Speed Rail station pickups.' },
          ].map((svc, idx) => (
            <RevealOnScroll key={svc.title} delayMs={idx * 55}>
              <Link
                to={svc.to}
                className="group h-full bg-white rounded-2xl p-6 border border-gray-200 hover:border-[#064B3B] hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-emerald-600 mb-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <h3 className="text-base font-bold text-[#064B3B] group-hover:text-[#F39A35] transition-colors">
                      {svc.title}
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">{svc.desc}</p>
                </div>
                <span className="text-xs font-bold text-[#F39A35] inline-flex items-center gap-1">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <CtaBanner />
    </div>
  );
};
