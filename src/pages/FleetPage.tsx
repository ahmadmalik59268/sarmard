import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  DoorClosed,
  Luggage,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { VEHICLE_CATEGORIES } from '../data/fleet';
import { VehicleCategory } from '../types';

type CategoryFilter = 'All' | VehicleCategory;

export const FleetPage: React.FC = () => {
  const navigate = useNavigate();
  const { startDirectBooking, addToCart, formatPrice, vehicles } = useApp();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [minSeats, setMinSeats] = useState<number>(1);

  const filteredVehicles = vehicles.filter((v) => {
    const matchesCat = activeCategory === 'All' || v.category === activeCategory;
    const matchesSeats = v.seats >= minSeats;
    return matchesCat && matchesSeats;
  });

  const handleBookNow = (vehicleId: string) => {
    startDirectBooking({ vehicleId }, 1);
    navigate('/booking');
  };

  const handleAddToCart = (vehicleId: string, vehicleName: string, fareSar: number) => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 3);
    addToCart({
      serviceType: 'airport',
      title: `Jeddah Airport to Makkah (${vehicleName})`,
      pickupLocation: 'King Abdulaziz Int\'l Airport (JED)',
      dropoffLocation: 'Makkah Hotel',
      date: defaultDate.toISOString().split('T')[0],
      time: '14:30',
      passengers: Math.min(4, getMaxForQuick(vehicleId)),
      luggage: 3,
      vehicleId,
      fareSar,
    });
  };

  const getMaxForQuick = (id: string) =>
    vehicles.find((v) => v.id === id)?.seats ?? 4;

  return (
    <div>
      {/* Bright Fleet Hero */}
      <section className="bg-gradient-to-b from-[#F4F8F5] via-[#edf5f0] to-[#FAFCF8] pt-12 pb-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="animate-hero-in inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-[#064B3B] text-xs font-bold uppercase tracking-widest mb-4">
            <CarFront className="w-3.5 h-3.5 text-[#F39A35]" />
            <span>Modern Saudi Fleet</span>
          </span>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-[#064B3B] leading-tight mb-4 text-balance">
            Our Fleet — <span className="text-[#F39A35]">A Car For Every Group Size</span>
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Every vehicle is air-conditioned, privately driven, and maintained for smooth highway travel across Jeddah, Makkah, Madinah, and Taif.
          </p>
        </div>
      </section>

      {/* Filters Bar */}
      <section className="animate-hero-in-delay px-4 py-6 max-w-7xl mx-auto border-b border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                activeCategory === 'All'
                  ? 'bg-[#064B3B] text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-700 hover:border-[#064B3B]'
              }`}
            >
              All Vehicles ({vehicles.length})
            </button>
            {VEHICLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#064B3B] text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-[#064B3B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="fleet-seat-filter"
              className="text-xs font-bold text-gray-500 uppercase tracking-wider"
            >
              Min Seats:
            </label>
            <select
              id="fleet-seat-filter"
              value={minSeats}
              onChange={(e) => setMinSeats(Number(e.target.value))}
              className="text-xs font-semibold rounded-lg border border-gray-200 py-2 px-3 bg-white focus:border-[#064B3B] focus:outline-none"
            >
              <option value={1}>Any Capacity</option>
              <option value={4}>4+ Seats</option>
              <option value={7}>7+ Seats (Family)</option>
              <option value={11}>11+ Seats (Group Van)</option>
              <option value={20}>20+ Seats (Coach)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Fleet Grid */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        {filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
            <h2 className="text-lg font-bold text-[#064B3B] mb-2">
              No vehicles match those filters
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Try resetting the category or minimum seat filter to view our full fleet.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setMinSeats(1);
              }}
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs px-5 py-2.5 rounded-full transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredVehicles.map((vehicle, idx) => (
              <RevealOnScroll key={vehicle.id} intensity="strong" delayMs={(idx % 3) * 80}>
                <article className="h-full group bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#064B3B]/35 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <Link
                      to={`/fleet/${vehicle.slug}`}
                      className="block relative h-52 bg-gray-50 overflow-hidden border-b border-gray-100"
                    >
                      <SafeImage
                        src={vehicle.images[0]}
                        alt={vehicle.name}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-sm transition-colors">
                        {vehicle.category}
                      </span>
                      {vehicle.featured && (
                        <span className="absolute top-3 right-3 bg-[#F39A35] text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-sm">
                          Most Popular
                        </span>
                      )}
                    </Link>

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <Link to={`/fleet/${vehicle.slug}`}>
                          <h2 className="text-xl font-extrabold text-[#064B3B] hover:text-[#F39A35] transition">
                            {vehicle.name}
                          </h2>
                        </Link>
                        <p className="text-xs text-gray-500 font-medium">{vehicle.tagline}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] uppercase text-gray-400 font-bold block">
                          Starting From
                        </span>
                        <span className="text-base font-extrabold text-[#064B3B] tabular-nums">
                          {formatPrice(vehicle.startingFareSar)}
                        </span>
                      </div>
                    </div>

                    {/* Capacity Badges Row */}
                    <div className="grid grid-cols-3 gap-2 my-4 bg-[#F4F8F5] rounded-xl p-2.5 text-center border border-emerald-100/60 tabular-nums">
                      <div>
                        <span className="flex items-center justify-center gap-1 text-xs font-extrabold text-[#064B3B]">
                          <Users className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.seats}
                        </span>
                        <span className="text-[10px] text-gray-500">Passengers</span>
                      </div>
                      <div>
                        <span className="flex items-center justify-center gap-1 text-xs font-extrabold text-[#064B3B]">
                          <Luggage className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.luggageCount}
                        </span>
                        <span className="text-[10px] text-gray-500">Suitcases</span>
                      </div>
                      <div>
                        <span className="flex items-center justify-center gap-1 text-xs font-extrabold text-[#064B3B]">
                          <DoorClosed className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.doors}
                        </span>
                        <span className="text-[10px] text-gray-500">Doors</span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                      {vehicle.shortDescription}
                    </p>

                    <ul className="space-y-1.5 text-xs text-gray-700 mb-4">
                      {vehicle.features.slice(0, 3).map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <Link
                    to={`/fleet/${vehicle.slug}`}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:border-[#064B3B] text-xs font-bold text-[#064B3B] transition whitespace-nowrap"
                  >
                    View Details
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      handleAddToCart(vehicle.id, vehicle.name, vehicle.startingFareSar)
                    }
                    className="p-2.5 rounded-xl border border-gray-200 hover:border-[#064B3B] text-[#064B3B] transition cursor-pointer"
                    title="Add quick trip to cart"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBookNow(vehicle.id)}
                    className="flex-1 bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        )}
      </section>

      <CtaBanner title="Need help picking the right vehicle for your family?" />
    </div>
  );
};
