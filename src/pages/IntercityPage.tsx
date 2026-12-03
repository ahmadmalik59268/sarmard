import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Route,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';
import { CITIES } from '../data/routes';

export const IntercityPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    startDirectBooking,
    addToCart,
    formatPrice,
    vehicles,
    routes,
    calculateFareSar,
    estimateFareSar,
  } = useApp();

  const [fromCity, setFromCity] = useState('Makkah');
  const [toCity, setToCity] = useState('Madinah');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('09:00');
  const [passengers, setPassengers] = useState(4);
  const [selectedVehicleId, setSelectedVehicleId] = useState('hyundai-staria');

  const intercityRoutes = routes.filter((r) => r.type === 'intercity');

  const swapCities = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const handleBookCustom = () => {
    startDirectBooking(
      {
        serviceType: 'intercity',
        pickupLocation: fromCity,
        dropoffLocation: toCity,
        date,
        time,
        passengers,
        vehicleId: selectedVehicleId,
      },
      3
    );
    navigate('/booking');
  };

  const handleSelectPopularRoute = (from: string, to: string, baseFareSar: number) => {
    startDirectBooking(
      {
        serviceType: 'intercity',
        pickupLocation: from,
        dropoffLocation: to,
        date,
        time,
        passengers,
        vehicleId: selectedVehicleId,
        customBaseFareSar: baseFareSar,
      },
      2
    );
    navigate('/booking');
  };

  return (
    <div>
      {/* Intercity Hero */}
      <section className="bg-gradient-to-b from-[#F4F8F5] via-[#edf5f0] to-[#FAFCF8] pt-12 pb-16 px-4 overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="animate-hero-in inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-[#064B3B] text-xs font-bold uppercase tracking-widest mb-4">
              <Route className="w-3.5 h-3.5 text-[#F39A35]" />
              <span>Makkah • Madinah • Jeddah • Taif</span>
            </span>
            <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-[#064B3B] leading-tight mb-4 text-balance">
              Private <span className="text-[#F39A35]">Intercity Transfers</span> Across Saudi Arabia
            </h1>
            <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-600 leading-relaxed mb-6 max-w-xl">
              Travel smoothly from hotel lobby to hotel lobby between Makkah, Madinah, Jeddah, Taif, and Badr—with optional Miqat stops and rest breaks along the way.
            </p>
            <div className="animate-hero-in-delay-2 flex flex-wrap gap-4 text-xs font-semibold text-[#064B3B]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Door-to-door highway travel
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Optional Dhul Hulayfah Miqat stop
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Modern AC vehicles
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 animate-hero-in-delay-2">
            <div className="group rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl border-4 border-white h-64 sm:h-80 transition-all duration-300">
              <SafeImage
                src={STITCH_IMAGES.serviceIntercity}
                alt="Saudi Arabia modern expressway connecting Makkah and Madinah"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </div>
        </div>
      </section>

      {/* City-to-City Builder */}
      <section className="px-4 -mt-6 relative z-10 mb-16">
        <div className="animate-hero-in-delay max-w-6xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-5 sm:p-8">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#064B3B] mb-5">
            Plan Your Intercity Journey
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                From City
              </label>
              <select
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              >
                {CITIES.map((city: string) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                type="button"
                onClick={swapCities}
                aria-label="Swap departure and destination cities"
                className="w-10 h-10 rounded-full border border-gray-200 hover:border-[#064B3B] bg-gray-50 hover:bg-[#EBF5F0] text-[#064B3B] flex items-center justify-center transition cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Destination City
              </label>
              <select
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              >
                {CITIES.map((city: string) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Travel Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-2 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Passengers
              </label>
              <select
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 9, 11, 16, 22].map((n) => (
                  <option key={n} value={n}>
                    {n} Guests
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-gray-600">
              Estimated fare for{' '}
              <span className="font-bold text-[#064B3B]">
                {fromCity} → {toCity}
              </span>{' '}
              starts at{' '}
              <span className="font-extrabold text-[#064B3B] tabular-nums">
                {formatPrice(estimateFareSar(fromCity, toCity, 'toyota-camry'))}
              </span>
            </div>
            <button
              type="button"
              onClick={handleBookCustom}
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-2.5 px-6 rounded-full shadow transition inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Book {fromCity} → {toCity}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Popular Intercity Routes */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <div className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
              POPULAR CORRIDORS
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
              Available Intercity Routes
            </h2>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {intercityRoutes.map((route, idx) => {
            const fareSar = calculateFareSar(route.baseFareSar, selectedVehicleId);
            return (
              <RevealOnScroll key={route.id} intensity="strong" delayMs={(idx % 3) * 80}>
                <div className="h-full group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#064B3B]/35 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="h-44 relative overflow-hidden">
                      <SafeImage
                        src={route.image}
                        alt={route.label}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-sm transition-colors">
                        {route.distanceKm} km · {route.durationLabel}
                      </span>
                    </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-[#064B3B] mb-2">{route.label}</h3>
                    {route.viaStop && (
                      <p className="text-xs font-semibold text-[#F39A35] mb-2">
                        {route.viaStop}
                      </p>
                    )}
                    <ul className="space-y-1.5 text-xs text-gray-600 mb-4">
                      {route.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase text-gray-400 font-bold block">
                      From (Sedan / Selected)
                    </span>
                    <span className="text-base font-extrabold text-[#064B3B] tabular-nums">
                      {formatPrice(fareSar)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectPopularRoute(route.from, route.to, route.baseFareSar)
                    }
                    className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Book Route</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>

      {/* Vehicle Options for Selected Intercity Route */}
      <section className="py-16 px-4 bg-[#EBF5F0] mt-8">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll intensity="subtle">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
                  VEHICLE COMPARISON
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
                  Fares for {fromCity} → {toCity}
                </h2>
              </div>
              <p className="text-xs text-gray-600">
                Select a vehicle below to book directly or bundle into your cart.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vehicles.map((vehicle, idx) => {
              const fare = estimateFareSar(fromCity, toCity, vehicle.id);
              const isSelected = selectedVehicleId === vehicle.id;

              return (
                <RevealOnScroll key={vehicle.id} intensity="normal" delayMs={(idx % 3) * 70}>
                  <div
                    onClick={() => setSelectedVehicleId(vehicle.id)}
                    className={`h-full bg-white rounded-2xl p-5 border transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg ${
                      isSelected ? 'border-[#064B3B] ring-2 ring-[#064B3B]/15 shadow-md' : 'border-emerald-100'
                    }`}
                  >
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <SafeImage
                        src={vehicle.images[0]}
                        alt={vehicle.name}
                        className="w-20 h-14 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-[#064B3B] truncate">
                          {vehicle.name}
                        </h3>
                        <p className="text-xs text-gray-500 flex items-center gap-2 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" /> {vehicle.seats} seats
                          </span>
                          <span>·</span>
                          <span>{vehicle.luggageCount} bags</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-[#064B3B] tabular-nums">
                      {formatPrice(fare)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart({
                            serviceType: 'intercity',
                            title: `${fromCity} to ${toCity} (${vehicle.name})`,
                            pickupLocation: fromCity,
                            dropoffLocation: toCity,
                            date,
                            time,
                            passengers,
                            luggage: passengers,
                            vehicleId: vehicle.id,
                            fareSar: fare,
                          });
                        }}
                        className="p-2 rounded-lg border border-gray-200 hover:border-[#064B3B] text-[#064B3B] cursor-pointer"
                        title="Add ride to cart"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startDirectBooking(
                            {
                              serviceType: 'intercity',
                              pickupLocation: fromCity,
                              dropoffLocation: toCity,
                              date,
                              time,
                              passengers,
                              vehicleId: vehicle.id,
                            },
                            3
                          );
                          navigate('/booking');
                        }}
                        className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs px-4 py-2 rounded-lg transition cursor-pointer"
                      >
                        Select &amp; Book
                      </button>
                    </div>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Journey Info */}
      <section className="py-14 px-4 max-w-6xl mx-auto">
        <RevealOnScroll direction="zoom" intensity="normal">
          <div className="bg-[#FAF8EF] border border-amber-100 rounded-3xl p-6 sm:p-10 shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#F39A35] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-[#064B3B] mb-1">Flexible Departure Times</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Leave after Fajr, Dhuhr, or late evening—our intercity drivers operate 24/7 around your prayer schedule.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#F39A35] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-[#064B3B] mb-1">Miqat Stop Available</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Traveling from Madinah to Makkah? Request a 30-minute stop at Dhul Hulayfah (Abyar Ali) to wear Ihram.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-[#F39A35] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-[#064B3B] mb-1">Comfort Breaks Included</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Stop anytime at modern highway rest areas along Al-Hijrah Road for food, tea, or Salah.
                </p>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      <CtaBanner title="Traveling between Makkah and Madinah?" />
    </div>
  );
};
