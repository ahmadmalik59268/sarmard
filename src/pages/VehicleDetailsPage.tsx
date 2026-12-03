import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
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

export const VehicleDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { startDirectBooking, addToCart, formatPrice, vehicles, routes, calculateFareSar } =
    useApp();

  const vehicle = vehicles.find((v) => v.slug === slug) || vehicles[0];
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedRouteId, setSelectedRouteId] = useState(routes[0]?.id || '');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('14:30');

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];
  const routeFareSar = selectedRoute
    ? calculateFareSar(selectedRoute.baseFareSar, vehicle.id)
    : vehicle.startingFareSar;

  const sampleRoutes = routes.slice(0, 6);

  const handleBookVehicleRoute = () => {
    if (!selectedRoute) return;
    startDirectBooking(
      {
        serviceType: selectedRoute.type === 'airport' ? 'airport' : 'intercity',
        pickupLocation: selectedRoute.from,
        dropoffLocation: selectedRoute.to,
        date,
        time,
        vehicleId: vehicle.id,
        customBaseFareSar: selectedRoute.baseFareSar,
      },
      3
    );
    navigate('/booking');
  };

  const handleAddToCart = () => {
    if (!selectedRoute) return;
    addToCart({
      serviceType: selectedRoute.type === 'airport' ? 'airport' : 'intercity',
      title: `${selectedRoute.label} (${vehicle.name})`,
      pickupLocation: selectedRoute.from,
      dropoffLocation: selectedRoute.to,
      date,
      time,
      passengers: Math.min(4, vehicle.seats),
      luggage: Math.min(4, vehicle.luggageCount),
      vehicleId: vehicle.id,
      fareSar: routeFareSar,
    });
  };

  return (
    <div>
      {/* Breadcrumb & Main Showcase */}
      <section className="bg-gradient-to-b from-[#F4F8F5] to-[#FAFCF8] pt-8 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <Link
            to="/fleet"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#064B3B] hover:text-[#F39A35] mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Our Fleet</span>
          </Link>

          <div className="animate-hero-in-delay bg-white rounded-3xl border border-gray-100 shadow-lg hover:shadow-xl transition-shadow p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Gallery */}
            <div className="lg:col-span-6 space-y-3">
              <div className="group rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden h-64 sm:h-80 flex items-center justify-center relative">
                <span className="absolute top-4 left-4 bg-[#064B3B] text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full z-10">
                  {vehicle.category}
                </span>
                <SafeImage
                  key={activePhotoIdx}
                  src={vehicle.images[activePhotoIdx] || vehicle.images[0]}
                  alt={vehicle.name}
                  className="w-full h-full object-cover animate-panel-in group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              {vehicle.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {vehicle.images.map((img, idx) => (
                    <button
                      key={`${vehicle.id}-img-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`h-16 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                        activePhotoIdx === idx
                          ? 'border-[#064B3B]'
                          : 'border-gray-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img}
                        alt={`${vehicle.name} angle ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Specs & Quick Booking */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
                  {vehicle.tagline}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-[#064B3B]">
                    {vehicle.name}
                  </h1>
                  <span className="text-lg font-extrabold text-[#064B3B] tabular-nums">
                    From {formatPrice(vehicle.startingFareSar)}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {vehicle.fullDescription}
              </p>

              {/* Spec Boxes */}
              <div className="grid grid-cols-3 gap-3 tabular-nums">
                <div className="bg-[#F4F8F5] rounded-xl p-3 border border-emerald-100/70">
                  <span className="text-[10px] font-bold uppercase text-gray-500 block">
                    Passengers
                  </span>
                  <span className="text-lg font-extrabold text-[#064B3B] flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#F39A35]" /> {vehicle.seats}
                  </span>
                </div>
                <div className="bg-[#F4F8F5] rounded-xl p-3 border border-emerald-100/70">
                  <span className="text-[10px] font-bold uppercase text-gray-500 block">
                    Luggage
                  </span>
                  <span className="text-lg font-extrabold text-[#064B3B] flex items-center gap-1.5">
                    <Luggage className="w-4 h-4 text-[#F39A35]" /> {vehicle.luggageCount} Bags
                  </span>
                </div>
                <div className="bg-[#F4F8F5] rounded-xl p-3 border border-emerald-100/70">
                  <span className="text-[10px] font-bold uppercase text-gray-500 block">
                    Doors
                  </span>
                  <span className="text-lg font-extrabold text-[#064B3B] flex items-center gap-1.5">
                    <DoorClosed className="w-4 h-4 text-[#F39A35]" /> {vehicle.doors}
                  </span>
                </div>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700 font-medium">
                {vehicle.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* Quick Booking Widget for This Vehicle */}
              <div className="bg-[#FAF8EF] border border-amber-100 rounded-2xl p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-[#064B3B]">
                  Reserve {vehicle.name} for Your Route
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Select Route
                    </label>
                    <select
                      value={selectedRouteId}
                      onChange={(e) => setSelectedRouteId(e.target.value)}
                      className="w-full text-xs font-semibold rounded-lg border border-gray-200 py-2.5 px-3 bg-white focus:border-[#064B3B] focus:outline-none"
                    >
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-xs font-semibold rounded-lg border border-gray-200 py-2 px-3 bg-white focus:border-[#064B3B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Pickup Time
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full text-xs font-semibold rounded-lg border border-gray-200 py-2 px-3 bg-white focus:border-[#064B3B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500 block">
                      Selected Route Fare
                    </span>
                    <span className="text-xl font-extrabold text-[#064B3B] tabular-nums">
                      {formatPrice(routeFareSar)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="px-4 py-2.5 rounded-full border border-gray-300 bg-white hover:border-[#064B3B] text-xs font-bold text-[#064B3B] transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleBookVehicleRoute}
                      className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-5 rounded-full shadow transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Route Pricing Table */}
      <section className="py-12 px-4 max-w-6xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#064B3B] mb-6">
            Sample Route Rates — {vehicle.name}
          </h2>
        </RevealOnScroll>
        <RevealOnScroll intensity="normal" delayMs={80}>
          <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto shadow-sm hover:shadow-md transition-shadow">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F4F8F5] text-[#064B3B] text-xs uppercase font-bold">
              <tr>
                <th className="py-3.5 px-5">Route</th>
                <th className="py-3.5 px-5">Distance</th>
                <th className="py-3.5 px-5">Duration</th>
                <th className="py-3.5 px-5">Fare</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sampleRoutes.map((route) => {
                const fare = calculateFareSar(route.baseFareSar, vehicle.id);
                return (
                  <tr key={route.id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 px-5 font-semibold text-[#064B3B]">{route.label}</td>
                    <td className="py-3.5 px-5 text-gray-600 tabular-nums">{route.distanceKm} km</td>
                    <td className="py-3.5 px-5 text-gray-600">{route.durationLabel}</td>
                    <td className="py-3.5 px-5 font-extrabold text-[#064B3B] tabular-nums">
                      {formatPrice(fare)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          startDirectBooking(
                            {
                              serviceType: route.type === 'airport' ? 'airport' : 'intercity',
                              pickupLocation: route.from,
                              dropoffLocation: route.to,
                              vehicleId: vehicle.id,
                              customBaseFareSar: route.baseFareSar,
                            },
                            3
                          );
                          navigate('/booking');
                        }}
                        className="text-xs font-bold text-[#F39A35] hover:text-[#064B3B] cursor-pointer"
                      >
                        Book →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </RevealOnScroll>
      </section>

      <CtaBanner />
    </div>
  );
};
