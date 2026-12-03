import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Luggage,
  PlaneLanding,
  ShieldCheck,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { FaqAccordion } from '../components/FaqAccordion';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';
import { AIRPORT_LOCATIONS, DROPOFF_DESTINATIONS } from '../data/routes';

export const AirportTransferPage: React.FC = () => {
  const navigate = useNavigate();
  const { startDirectBooking, addToCart, formatPrice, vehicles, estimateFareSar, faqs } = useApp();

  const [pickupAirport, setPickupAirport] = useState(AIRPORT_LOCATIONS[0]);
  const [dropoff, setDropoff] = useState(DROPOFF_DESTINATIONS[0]);
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('14:30');
  const [passengers, setPassengers] = useState(3);
  const [selectedVehicleId, setSelectedVehicleId] = useState('hyundai-staria');

  const airportFaqs = faqs.filter(
    (f) => f.category === 'Airport Transfers' || f.category === 'Payments'
  );

  const handleBookVehicle = (vehicleId: string) => {
    startDirectBooking(
      {
        serviceType: 'airport',
        pickupLocation: pickupAirport,
        dropoffLocation: dropoff,
        date,
        time,
        passengers,
        vehicleId,
      },
      3
    );
    navigate('/booking');
  };

  const handleAddVehicleToCart = (vehicleId: string, vehicleName: string) => {
    const fareSar = estimateFareSar(pickupAirport, dropoff, vehicleId);
    addToCart({
      serviceType: 'airport',
      title: `Airport Transfer (${vehicleName})`,
      pickupLocation: pickupAirport,
      dropoffLocation: dropoff,
      date,
      time,
      passengers,
      luggage: passengers,
      vehicleId,
      fareSar,
    });
  };

  return (
    <div>
      {/* Bright Airport Hero */}
      <section className="bg-gradient-to-b from-[#F4F8F5] via-[#edf5f0] to-[#FAFCF8] pt-12 pb-16 px-4 overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="animate-hero-in inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-[#064B3B] text-xs font-bold uppercase tracking-widest mb-4">
              <PlaneLanding className="w-3.5 h-3.5 text-[#F39A35]" />
              <span>JED &amp; MED Airport Pickups</span>
            </span>
            <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-[#064B3B] leading-tight mb-4 text-balance">
              Seamless Saudi Arabia <span className="text-[#F39A35]">Airport Transfers</span>
            </h1>
            <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-600 leading-relaxed mb-6 max-w-xl">
              Step off your flight at King Abdulaziz International Airport (Jeddah) or Prince Mohammad Airport (Madinah) into a waiting, air-conditioned private vehicle straight to your hotel.
            </p>
            <div className="animate-hero-in-delay-2 flex flex-wrap gap-4 text-xs font-semibold text-[#064B3B]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Flight delay monitoring
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Arrivals hall meet &amp; greet
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Fixed agreed fare
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 animate-hero-in-delay-2">
            <div className="group rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl border-4 border-white h-64 sm:h-80 transition-all duration-300">
              <SafeImage
                src={STITCH_IMAGES.heroAirportCanopy}
                alt="King Abdulaziz International Airport Jeddah daytime canopy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Airport Calculator Form */}
      <section className="px-4 -mt-6 relative z-10 mb-16">
        <div className="animate-hero-in-delay max-w-6xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-5 sm:p-8">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#064B3B] mb-5">
            Configure Your Airport Transfer
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Pickup Airport
              </label>
              <select
                value={pickupAirport}
                onChange={(e) => setPickupAirport(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              >
                {AIRPORT_LOCATIONS.map((loc: string) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Drop-off Destination
              </label>
              <select
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              >
                {DROPOFF_DESTINATIONS.map((dest: string) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Arrival Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Arrival Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Passengers
              </label>
              <select
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="w-full text-xs sm:text-sm font-medium rounded-lg border border-gray-200 py-2.5 px-3 bg-gray-50/60 focus:border-[#064B3B] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 18, 22].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Passenger' : 'Passengers'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-gray-600">
              Showing live route pricing for{' '}
              <span className="font-bold text-[#064B3B]">{pickupAirport}</span> →{' '}
              <span className="font-bold text-[#064B3B]">{dropoff}</span>
            </div>
            <button
              type="button"
              onClick={() => handleBookVehicle(selectedVehicleId)}
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-2.5 px-6 rounded-full shadow transition inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continue with Selected Car</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Available Airport Vehicles */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <div className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
              AIRPORT FLEET &amp; FARES
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
              Choose Your Airport Vehicle
            </h2>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle, idx) => {
            const routeFare = estimateFareSar(pickupAirport, dropoff, vehicle.id);
            const fitsPassengers = vehicle.seats >= passengers;
            const isSelected = selectedVehicleId === vehicle.id;

            return (
              <RevealOnScroll key={vehicle.id} intensity="strong" delayMs={(idx % 3) * 80}>
                <div
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`h-full group rounded-2xl border bg-white p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer hover:-translate-y-1.5 hover:shadow-xl ${
                    isSelected
                      ? 'border-[#064B3B] ring-2 ring-[#064B3B]/15 shadow-lg'
                      : 'border-gray-200 hover:border-[#064B3B]/35'
                  }`}
                >
                  <div>
                    <div className="h-44 rounded-xl bg-gray-50 overflow-hidden mb-4 border border-gray-100 relative">
                      <SafeImage
                        src={vehicle.images[0]}
                        alt={vehicle.name}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 group-hover:bg-[#F39A35] text-[#064B3B] group-hover:text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-sm transition-colors">
                        {vehicle.category}
                      </span>
                    </div>

                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#064B3B]">{vehicle.name}</h3>
                      <p className="text-xs text-gray-500">{vehicle.tagline}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase text-gray-400 font-bold block">
                        Fixed Fare
                      </span>
                      <span className="text-base font-extrabold text-[#064B3B] tabular-nums">
                        {formatPrice(routeFare)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-600 my-3 py-2 border-y border-gray-100 tabular-nums">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.seats} Seats
                    </span>
                    <span className="flex items-center gap-1">
                      <Luggage className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.luggageCount} Bags
                    </span>
                  </div>

                  {!fitsPassengers && (
                    <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg mb-3">
                      Tip: {passengers} passengers exceeds {vehicle.seats} seats — consider a larger van.
                    </p>
                  )}

                  <p className="text-xs text-gray-600 leading-relaxed mb-5">
                    {vehicle.shortDescription}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookVehicle(vehicle.id);
                    }}
                    className="flex-1 bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddVehicleToCart(vehicle.id, vehicle.name);
                    }}
                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 hover:border-[#064B3B] text-[#064B3B] font-semibold text-xs transition flex items-center gap-1 cursor-pointer"
                    title="Add airport transfer to cart"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Cart</span>
                  </button>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>

      {/* Benefits of Airport Transfers */}
      <section className="py-16 px-4 bg-[#EBF5F0] my-8">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll intensity="subtle">
            <div className="text-center mb-10">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
                ARRIVAL COMFORT
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
                Why Pre-Book Your Saudi Airport Pickup
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <PlaneLanding className="w-5 h-5" />,
                title: 'Terminal Meet & Greet',
                desc: 'Pickup directly outside Terminal 1, North Terminal, or Hajj Terminal arrivals.',
              },
              {
                icon: <Clock className="w-5 h-5" />,
                title: 'Complimentary Wait Time',
                desc: 'We monitor flight landing times so immigration or baggage delays never stress you.',
              },
              {
                icon: <Luggage className="w-5 h-5" />,
                title: 'Zamzam & Luggage Ready',
                desc: 'Spacious trunks and high-roof vans tailored for international suitcases.',
              },
              {
                icon: <ShieldCheck className="w-5 h-5" />,
                title: 'Transparent Agreed Pricing',
                desc: 'All parking fees, highway tolls, and fuel are included in the quoted fare.',
              },
            ].map((b, idx) => (
              <RevealOnScroll key={b.title} intensity="strong" delayMs={idx * 75}>
                <div className="group h-full bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300">
                  <div className="w-10 h-10 rounded-full bg-[#EBF5F0] group-hover:bg-[#064B3B] text-[#064B3B] group-hover:text-white flex items-center justify-center mb-4 transition-colors duration-300">
                    {b.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#064B3B] mb-2">{b.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{b.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Airport FAQs */}
      <section className="py-16 px-4 max-w-4xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <div className="text-center mb-8">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
              AIRPORT FAQS
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B]">
              Airport Pickup Questions
            </h2>
          </div>
        </RevealOnScroll>
        <FaqAccordion items={airportFaqs} />
      </section>

      <CtaBanner title="Landing in Jeddah or Madinah soon?" />
    </div>
  );
};
