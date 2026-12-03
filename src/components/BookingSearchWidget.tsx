import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CarFront,
  Clock,
  Landmark,
  MapPin,
  PlaneLanding,
  Route,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ServiceType } from '../types';

const TAB_ROUTES: Record<
  ServiceType,
  { label: string; routes: { label: string; from: string; to: string }[] }
> = {
  airport: {
    label: 'Airport Transfer',
    routes: [
      {
        label: 'Jeddah Airport to Makkah Hotel',
        from: 'King Abdulaziz Int\'l Airport (JED) — Terminal 1',
        to: 'Makkah Hotel (Haram Area / Clock Tower)',
      },
      {
        label: 'Jeddah Airport to Madinah Hotel',
        from: 'King Abdulaziz Int\'l Airport (JED) — Terminal 1',
        to: 'Madinah Hotel (Central Haram Area)',
      },
      {
        label: 'Madinah Airport to Madinah Hotel',
        from: 'Prince Mohammad Bin Abdulaziz Airport (MED)',
        to: 'Madinah Hotel (Central Haram Area)',
      },
      {
        label: 'Makkah Hotel to Jeddah Airport',
        from: 'Makkah Hotel (Haram Area / Clock Tower)',
        to: 'King Abdulaziz Int\'l Airport (JED) — Terminal 1',
      },
    ],
  },
  intercity: {
    label: 'City & Intercity',
    routes: [
      { label: 'Makkah to Madinah Hotel', from: 'Makkah', to: 'Madinah' },
      { label: 'Madinah to Makkah (via Miqat)', from: 'Madinah', to: 'Makkah' },
      { label: 'Makkah to Madinah via Badr', from: 'Makkah', to: 'Madinah (via Badr)' },
      { label: 'Madinah to Jeddah City / Airport', from: 'Madinah', to: 'Jeddah Airport (JED)' },
      { label: 'Makkah to Taif Return Trip', from: 'Makkah', to: 'Taif' },
    ],
  },
  ziyarat: {
    label: 'Ziyarat Tours',
    routes: [
      { label: 'Makkah Historic Ziyarat Tour', from: 'Makkah Hotel', to: 'Makkah Ziyarat Circuit' },
      { label: 'Makkah Ziyarat + Miqat Umrah', from: 'Makkah Hotel', to: 'Makkah Ziyarat & Taneem' },
      { label: 'Madinah Blessed Landmarks Ziyarat', from: 'Madinah Hotel', to: 'Quba, Uhud & Qiblatayn' },
      { label: 'Taif Mountain Ziyarat & Return', from: 'Makkah Hotel', to: 'Taif Highlands' },
      { label: 'Badr Battlefield Heritage Trip', from: 'Madinah Hotel', to: 'Badr Valley' },
    ],
  },
  custom: {
    label: 'Custom Ride',
    routes: [
      { label: 'Haramain Station Makkah to Hotel', from: 'Makkah Train Station', to: 'Makkah Hotel' },
      { label: 'Haramain Station Madinah to Hotel', from: 'Madinah Train Station', to: 'Madinah Hotel' },
      { label: 'Custom Point-to-Point Itinerary', from: 'Jeddah City', to: 'Makkah Hotel' },
    ],
  },
};

export const BookingSearchWidget: React.FC = () => {
  const navigate = useNavigate();
  const { bookingDraft, startDirectBooking, vehicles } = useApp();

  const [activeTab, setActiveTab] = useState<ServiceType>('airport');
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number>(0);
  const [date, setDate] = useState<string>(bookingDraft.date);
  const [time, setTime] = useState<string>(bookingDraft.time);
  const [vehicleId, setVehicleId] = useState<string>(vehicles[0]?.id || 'hyundai-staria');

  const currentRoutes = TAB_ROUTES[activeTab].routes;
  const activeRoute = currentRoutes[selectedRouteIndex] || currentRoutes[0];

  const handleTabChange = (tab: ServiceType) => {
    setActiveTab(tab);
    setSelectedRouteIndex(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startDirectBooking(
      {
        serviceType: activeTab,
        pickupLocation: activeRoute.from,
        dropoffLocation: activeRoute.to,
        date,
        time,
        vehicleId,
      },
      activeTab === 'custom' ? 1 : 2
    );
    navigate('/booking');
  };

  const tabItems: { id: ServiceType; label: string; icon: React.ReactNode }[] = [
    { id: 'airport', label: 'Airport Transfer', icon: <PlaneLanding className="w-4 h-4" /> },
    { id: 'intercity', label: 'City & Intercity', icon: <Building2 className="w-4 h-4" /> },
    { id: 'ziyarat', label: 'Ziyarat Tours', icon: <Landmark className="w-4 h-4" /> },
    { id: 'custom', label: 'Custom Ride', icon: <Route className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 relative z-20" id="booking">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        {/* Full-Width Stacked Icon Top Tabs matching reference screenshot */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-100">
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`group flex flex-col items-center justify-center gap-1.5 py-3.5 px-3 text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#064B3B] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-[#064B3B]'}`}>{tab.icon}</span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Pill-Shaped Input Row */}
        <form
          key={activeTab}
          onSubmit={handleSubmit}
          className="animate-panel-in p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="lg:col-span-4">
            <label
              htmlFor="hero-route-select"
              className="block text-[11px] font-bold text-gray-700 mb-1.5 pl-2"
            >
              Route
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#064B3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="hero-route-select"
                value={selectedRouteIndex}
                onChange={(e) => setSelectedRouteIndex(Number(e.target.value))}
                className="w-full text-xs sm:text-sm font-medium rounded-full border border-gray-200 focus:border-[#064B3B] focus:outline-none py-2.5 pl-9 pr-8 bg-white text-gray-800 transition-colors"
              >
                {currentRoutes.map((route, idx) => (
                  <option key={route.label} value={idx}>
                    {route.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="hero-date-input"
              className="block text-[11px] font-bold text-gray-700 mb-1.5 pl-2"
            >
              Pickup Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#064B3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="hero-date-input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-full border border-gray-200 focus:border-[#064B3B] focus:outline-none py-2.5 pl-9 pr-3 bg-white text-gray-800 transition-colors"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="hero-time-input"
              className="block text-[11px] font-bold text-gray-700 mb-1.5 pl-2"
            >
              Pickup Time
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-[#064B3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="hero-time-input"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-full border border-gray-200 focus:border-[#064B3B] focus:outline-none py-2.5 pl-9 pr-3 bg-white text-gray-800 transition-colors"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="hero-vehicle-select"
              className="block text-[11px] font-bold text-gray-700 mb-1.5 pl-2"
            >
              Vehicle
            </label>
            <div className="relative">
              <CarFront className="w-4 h-4 text-[#064B3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="hero-vehicle-select"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium rounded-full border border-gray-200 focus:border-[#064B3B] focus:outline-none py-2.5 pl-9 pr-6 bg-white text-gray-800 transition-colors"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap min-h-[42px]"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Check &amp; Book</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
