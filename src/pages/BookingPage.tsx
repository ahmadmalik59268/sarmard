import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Luggage,
  MapPin,
  MessageCircle,
  Printer,
  Search,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';
import { BookingRecord, ServiceType, TrackedBookingSummary } from '../types';

const STEPS = [
  { num: 1, label: 'Select Journey' },
  { num: 2, label: 'Select Vehicle' },
  { num: 3, label: 'Passenger Info' },
  { num: 4, label: 'Booking Summary' },
];

const POPULAR_ROUTE_PILLS: {
  label: string;
  from: string;
  to: string;
  type: ServiceType;
  baseFareSar?: number;
}[] = [
  {
    label: 'Jeddah Airport to Makkah Hotel',
    from: "King Abdulaziz Int'l Airport (JED) — Terminal 1",
    to: 'Makkah Hotel (Haram Area / Clock Tower)',
    type: 'airport',
    baseFareSar: 200,
  },
  {
    label: 'Makkah Hotel to Jeddah Airport',
    from: 'Makkah Hotel (Haram Area / Clock Tower)',
    to: "King Abdulaziz Int'l Airport (JED) — Departure",
    type: 'airport',
    baseFareSar: 200,
  },
  {
    label: 'Jeddah Airport to Madinah Hotel',
    from: "King Abdulaziz Int'l Airport (JED)",
    to: 'Madinah Hotel (Central Haram Area)',
    type: 'airport',
    baseFareSar: 520,
  },
  {
    label: 'Madinah Hotel to Jeddah Airport',
    from: 'Madinah Hotel (Central Haram Area)',
    to: "King Abdulaziz Int'l Airport (JED)",
    type: 'airport',
    baseFareSar: 520,
  },
  {
    label: 'Makkah Hotel to Madinah Hotel',
    from: 'Makkah Hotel',
    to: 'Madinah Hotel',
    type: 'intercity',
    baseFareSar: 460,
  },
  {
    label: 'Madinah Hotel to Makkah Hotel',
    from: 'Madinah Hotel',
    to: 'Makkah Hotel',
    type: 'intercity',
    baseFareSar: 460,
  },
  {
    label: 'Makkah to Madinah via Badr (extra charges)',
    from: 'Makkah Hotel',
    to: 'Madinah Hotel (via Badr)',
    type: 'intercity',
    baseFareSar: 580,
  },
  {
    label: 'Madinah to Makkah via Badr (extra charges)',
    from: 'Madinah Hotel',
    to: 'Makkah Hotel (via Badr)',
    type: 'intercity',
    baseFareSar: 580,
  },
  {
    label: 'Jeddah Airport to Jeddah City',
    from: "King Abdulaziz Int'l Airport (JED)",
    to: 'Jeddah City Hotel / Corniche',
    type: 'airport',
    baseFareSar: 120,
  },
  {
    label: 'Jeddah City to Jeddah Airport',
    from: 'Jeddah City Hotel / Corniche',
    to: "King Abdulaziz Int'l Airport (JED)",
    type: 'airport',
    baseFareSar: 120,
  },
  {
    label: 'Madinah Airport to Madinah Hotel',
    from: 'Prince Mohammad Bin Abdulaziz Airport (MED)',
    to: 'Madinah Hotel (Central Haram Area)',
    type: 'airport',
    baseFareSar: 120,
  },
  {
    label: 'Madinah Hotel to Madinah Airport',
    from: 'Madinah Hotel (Central Haram Area)',
    to: 'Prince Mohammad Bin Abdulaziz Airport (MED)',
    type: 'airport',
    baseFareSar: 120,
  },
  {
    label: 'Madinah Airport to Makkah Hotel',
    from: 'Prince Mohammad Bin Abdulaziz Airport (MED)',
    to: 'Makkah Hotel (Haram Area / Clock Tower)',
    type: 'airport',
    baseFareSar: 520,
  },
  {
    label: 'Taif Airport to Makkah Hotel',
    from: 'Taif Regional Airport (TIF)',
    to: 'Makkah Hotel',
    type: 'airport',
    baseFareSar: 280,
  },
  {
    label: 'Makkah Hotel to Makkah Train Station',
    from: 'Makkah Hotel',
    to: 'Makkah Haramain Train Station',
    type: 'custom',
    baseFareSar: 90,
  },
  {
    label: 'Makkah Train Station to Makkah Hotel',
    from: 'Makkah Haramain Train Station',
    to: 'Makkah Hotel',
    type: 'custom',
    baseFareSar: 90,
  },
  {
    label: 'Madinah Hotel to Madinah Train Station',
    from: 'Madinah Hotel',
    to: 'Madinah Haramain Train Station',
    type: 'custom',
    baseFareSar: 90,
  },
  {
    label: 'Madinah Train Station to Madinah Hotel',
    from: 'Madinah Haramain Train Station',
    to: 'Madinah Hotel',
    type: 'custom',
    baseFareSar: 90,
  },
  {
    label: 'Makkah Ziyarat (Mazarat Makkah)',
    from: 'Makkah Hotel Lobby',
    to: 'Makkah Ziyarat (Mazarat Makkah)',
    type: 'ziyarat',
    baseFareSar: 250,
  },
  {
    label: "Makkah Ziyarat with Ji'ranah",
    from: 'Makkah Hotel Lobby',
    to: "Makkah Ziyarat with Ji'ranah",
    type: 'ziyarat',
    baseFareSar: 300,
  },
  {
    label: 'Madinah Ziyarat (Mazarat Madinah)',
    from: 'Madinah Hotel Lobby',
    to: 'Madinah Ziyarat (Mazarat Madinah)',
    type: 'ziyarat',
    baseFareSar: 220,
  },
  {
    label: 'Makkah Hotel to Taif Ziyarat and Back',
    from: 'Makkah Hotel Lobby',
    to: 'Taif Ziyarat and Back',
    type: 'ziyarat',
    baseFareSar: 380,
  },
  {
    label: 'Other route (tell us in the notes)',
    from: 'Custom Pickup Point',
    to: 'Custom Destination',
    type: 'custom',
    baseFareSar: 240,
  },
];

const LOCATION_SUGGESTIONS = [
  "King Abdulaziz Int'l Airport (JED) — Terminal 1",
  "King Abdulaziz Int'l Airport (JED) — North Terminal",
  'Prince Mohammad Bin Abdulaziz Airport (MED)',
  'Makkah Hotel (Haram Area / Clock Tower)',
  'Madinah Hotel (Central Haram Area)',
  'Jeddah City Hotel / Corniche',
  'Makkah Haramain Train Station',
  'Madinah Haramain Train Station',
  'Taif Highlands / Hotel',
  'Badr Historic Valley',
];

export const BookingPage: React.FC = () => {
  const {
    bookingDraft,
    updateBookingDraft,
    updatePassengerInfo,
    bookingStep,
    setBookingStep,
    checkoutMode,
    setCheckoutMode,
    cartItems,
    cartTotalSar,
    addToCart,
    clearCart,
    formatPrice,
    resetBookingDraft,
    vehicles,
    routes,
    getVehicle,
    estimateFareSar,
    submitBookingRecord,
    trackBookings,
    siteSettings,
  } = useApp();

  const wizardRef = useRef<HTMLDivElement | null>(null);
  const [wizardOpen, setWizardOpen] = useState<boolean>(
    bookingStep > 1 || checkoutMode === 'cart'
  );
  const [selectedRouteLabel, setSelectedRouteLabel] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  // Order Tracking State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackSearched, setTrackSearched] = useState(false);
  const [trackResults, setTrackResults] = useState<TrackedBookingSummary[]>([]);

  useEffect(() => {
    if (bookingStep > 1 || checkoutMode === 'cart') {
      setWizardOpen(true);
    }
  }, [bookingStep, checkoutMode]);

  const scrollToWizard = () => {
    setWizardOpen(true);
    setTimeout(() => {
      wizardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  // Merge any extra routes created in /admin into selectable pills
  const adminExtraPills = routes
    .filter(
      (r) => !POPULAR_ROUTE_PILLS.some((p) => p.label.toLowerCase() === r.label.toLowerCase())
    )
    .map((r) => ({
      label: r.label,
      from: r.from,
      to: r.to,
      type: (r.type === 'local' ? 'custom' : r.type) as ServiceType,
      baseFareSar: r.baseFareSar,
    }));

  const allRouteOptions = [...POPULAR_ROUTE_PILLS, ...adminExtraPills];

  const handleSelectRouteOption = (label: string, advanceToStep?: number) => {
    setSelectedRouteLabel(label);
    const match = allRouteOptions.find((r) => r.label === label);
    if (match) {
      updateBookingDraft({
        serviceType: match.type,
        pickupLocation: match.from,
        dropoffLocation: match.to,
        customBaseFareSar: match.baseFareSar,
      });
    }
    if (advanceToStep) {
      setBookingStep(advanceToStep);
      scrollToWizard();
    }
  };

  const handleStartBarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRouteLabel) {
      const match = allRouteOptions.find((r) => r.label === selectedRouteLabel);
      if (match) {
        updateBookingDraft({
          serviceType: match.type,
          pickupLocation: match.from,
          dropoffLocation: match.to,
          customBaseFareSar: match.baseFareSar,
        });
      }
    }
    setCheckoutMode('single');
    setBookingStep(selectedRouteLabel ? 3 : 1);
    scrollToWizard();
  };

  const handleSelectCarCard = (vehicleId: string) => {
    setCheckoutMode('single');
    updateBookingDraft({ vehicleId });
    setBookingStep(1);
    scrollToWizard();
  };

  const selectedVehicle = getVehicle(bookingDraft.vehicleId);
  const singleRideFareSar = bookingDraft.customBaseFareSar
    ? Math.round((bookingDraft.customBaseFareSar * selectedVehicle.fareMultiplier) / 10) * 10
    : estimateFareSar(
        bookingDraft.pickupLocation,
        bookingDraft.dropoffLocation,
        bookingDraft.vehicleId
      );

  const totalOrderSar =
    checkoutMode === 'cart' && cartItems.length > 0 ? cartTotalSar : singleRideFareSar;

  const validateStep1 = () => {
    const nextErrors: Record<string, string> = {};
    if (!bookingDraft.pickupLocation.trim()) {
      nextErrors.pickupLocation = 'Please enter a pickup location.';
    }
    if (!bookingDraft.dropoffLocation.trim()) {
      nextErrors.dropoffLocation = 'Please enter a drop-off location.';
    }
    if (!bookingDraft.date) {
      nextErrors.date = 'Please select your travel date.';
    }
    if (!bookingDraft.time) {
      nextErrors.time = 'Please choose a pickup time.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = () => {
    const nextErrors: Record<string, string> = {};
    if (selectedVehicle.seats < bookingDraft.passengers) {
      nextErrors.vehicleId = `${selectedVehicle.name} seats ${selectedVehicle.seats} passengers, but you selected ${bookingDraft.passengers}. Please choose a larger vehicle.`;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep3 = () => {
    const nextErrors: Record<string, string> = {};
    const { fullName, email, phone } = bookingDraft.passengerInfo;
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the lead passenger full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (phone.trim().replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (bookingStep === 1 && validateStep1()) {
      setBookingStep(2);
    } else if (bookingStep === 2 && validateStep2()) {
      setBookingStep(3);
    } else if (bookingStep === 3 && validateStep3()) {
      setBookingStep(4);
    }
  };

  const handleBack = () => {
    setErrors({});
    if (bookingStep > 1) {
      if (checkoutMode === 'cart' && bookingStep === 3) {
        setCheckoutMode('single');
      }
      setBookingStep(bookingStep - 1);
    }
  };

  const handleAddCurrentRideToCart = () => {
    if (!validateStep1()) return;
    addToCart({
      serviceType: bookingDraft.serviceType,
      title: `${bookingDraft.pickupLocation.split('(')[0].trim()} → ${bookingDraft.dropoffLocation
        .split('(')[0]
        .trim()}`,
      pickupLocation: bookingDraft.pickupLocation,
      dropoffLocation: bookingDraft.dropoffLocation,
      date: bookingDraft.date,
      time: bookingDraft.time,
      passengers: bookingDraft.passengers,
      luggage: bookingDraft.luggage,
      vehicleId: bookingDraft.vehicleId,
      includeMiqatStop: bookingDraft.includeMiqatStop,
      includeChildSeat: bookingDraft.includeChildSeat,
      fareSar: singleRideFareSar,
    });
  };

  const handleConfirmBooking = async () => {
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const ridesToSave =
        checkoutMode === 'cart' && cartItems.length > 0
          ? cartItems
          : [
              {
                id: `ride-${Date.now()}`,
                serviceType: bookingDraft.serviceType,
                title: `${bookingDraft.pickupLocation.split('(')[0].trim()} → ${bookingDraft.dropoffLocation
                  .split('(')[0]
                  .trim()}`,
                pickupLocation: bookingDraft.pickupLocation,
                dropoffLocation: bookingDraft.dropoffLocation,
                date: bookingDraft.date,
                time: bookingDraft.time,
                passengers: bookingDraft.passengers,
                luggage: bookingDraft.luggage,
                vehicleId: bookingDraft.vehicleId,
                ziyaratPackageId: bookingDraft.ziyaratPackageId,
                includeMiqatStop: bookingDraft.includeMiqatStop,
                includeChildSeat: bookingDraft.includeChildSeat,
                fareSar: singleRideFareSar,
                notes: bookingDraft.notes,
              },
            ];

      const record = await submitBookingRecord(
        checkoutMode === 'cart' && cartItems.length > 0 ? 'cart' : 'single',
        ridesToSave,
        bookingDraft.passengerInfo,
        totalOrderSar
      );

      setConfirmedBooking(record);
      if (checkoutMode === 'cart') {
        clearCart();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save booking. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setTrackLoading(true);
    try {
      const results = await trackBookings(trackQuery);
      setTrackResults(results);
      setTrackSearched(true);
    } finally {
      setTrackLoading(false);
    }
  };

  const handleStartFresh = () => {
    setConfirmedBooking(null);
    resetBookingDraft();
    setWizardOpen(false);
  };

  if (confirmedBooking) {
    const whatsappDigits = siteSettings.whatsappDisplay.replace(/\D/g, '') || '966590262425';
    const whatsappSummaryText = encodeURIComponent(
      `Assalamu Alaikum Sarmad Cabs,\nBooking Ref: ${confirmedBooking.reference}\nPassenger: ${confirmedBooking.passengerInfo.fullName} (${confirmedBooking.passengerInfo.phone})\nRides:\n${confirmedBooking.rides
        .map(
          (r, i) =>
            `${i + 1}. ${r.pickupLocation} -> ${r.dropoffLocation} | ${r.date} at ${r.time} (${getVehicle(r.vehicleId).name})`
        )
        .join('\n')}\nEstimated Fare: ${formatPrice(confirmedBooking.totalFareSar)}`
    );

    return (
      <section className="py-16 px-4 max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-emerald-100 shadow-xl p-6 sm:p-10 text-center animate-hero-in">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
            BOOKING CONFIRMED
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#064B3B] mb-2">
            Thank You, {confirmedBooking.passengerInfo.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto mb-6">
            Your ride request has been recorded with status <strong className="text-[#064B3B]">{confirmedBooking.status}</strong>. Save your reference number below to track dispatch updates anytime.
          </p>

          <div className="inline-block bg-[#FAF8EF] border border-amber-200 rounded-2xl px-6 py-3 mb-8">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
              Reference Number
            </span>
            <span className="text-xl font-extrabold text-[#064B3B] tabular-nums">
              {confirmedBooking.reference}
            </span>
          </div>

          <div className="bg-[#FAFDFB] border border-gray-200 rounded-2xl p-5 text-left text-xs sm:text-sm space-y-3 mb-8">
            <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
              <span className="text-gray-500">Lead Passenger</span>
              <span className="font-bold text-[#064B3B] text-right">
                {confirmedBooking.passengerInfo.fullName} ({confirmedBooking.passengerInfo.phone})
              </span>
            </div>
            {confirmedBooking.passengerInfo.hotelName && (
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                <span className="text-gray-500">Hotel / Gate</span>
                <span className="font-bold text-[#064B3B] text-right">
                  {confirmedBooking.passengerInfo.hotelName}
                </span>
              </div>
            )}
            {confirmedBooking.passengerInfo.flightNumber && (
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                <span className="text-gray-500">Flight Number</span>
                <span className="font-bold text-[#064B3B] text-right">
                  {confirmedBooking.passengerInfo.flightNumber}
                </span>
              </div>
            )}

            <div className="space-y-2 border-b border-gray-100 pb-3">
              <span className="text-gray-500 block">
                {confirmedBooking.rides.length > 1
                  ? `Scheduled Rides (${confirmedBooking.rides.length})`
                  : 'Ride Details'}
              </span>
              {confirmedBooking.rides.map((r) => (
                <div
                  key={r.id}
                  className="bg-white border border-gray-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#064B3B]">
                      {r.pickupLocation} → {r.dropoffLocation}
                    </div>
                    <div className="text-gray-500 mt-0.5">
                      {r.date} at {r.time} · {getVehicle(r.vehicleId).name} · {r.passengers} pax
                      {r.includeMiqatStop ? ' · Miqat Stop' : ''}
                      {r.includeChildSeat ? ' · Child Seat' : ''}
                    </div>
                  </div>
                  <span className="font-extrabold text-[#064B3B] tabular-nums shrink-0">
                    {formatPrice(r.fareSar)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between gap-4 pt-1">
              <span className="font-bold text-[#064B3B]">Estimated Fare (Pay on Pickup)</span>
              <span className="text-lg font-extrabold text-[#F39A35] tabular-nums">
                {formatPrice(confirmedBooking.totalFareSar)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${whatsappDigits}?text=${whatsappSummaryText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#1fb857] text-white font-bold text-xs py-2.5 px-5 rounded-full shadow transition inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-full border border-gray-300 text-xs font-bold text-gray-700 hover:border-[#064B3B] transition inline-flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Summary</span>
            </button>
            <button
              type="button"
              onClick={handleStartFresh}
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-6 rounded-full shadow transition cursor-pointer"
            >
              Book Another Ride
            </button>
            <Link to="/" className="text-xs font-bold text-[#064B3B] hover:underline px-3 py-2">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-[#FAFCF8] min-h-screen">
      {/* Dark Blurred Minaret Hero Banner */}
      <section className="relative overflow-hidden bg-[#052F25] text-white pt-14 pb-24 sm:pt-20 sm:pb-28 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <SafeImage
            src={STITCH_IMAGES.serviceCityRides}
            alt=""
            className="w-full h-full object-cover opacity-40 blur-[2px] scale-105 animate-hero-bg"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#032F27]/95 via-[#064B3B]/75 to-[#032F27]/75" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="animate-hero-in text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#F39A35] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F39A35]">Book Special Transport</span>
          </div>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-white mb-3">
            Book A Ride
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
            Be comfortable while you travel. Choose your car, pick your route and send your trip details.
          </p>
        </div>
      </section>

      {/* Overlapping Floating "Start your booking" Card */}
      <section className="relative z-20 px-4 -mt-12 sm:-mt-14 mb-12">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 p-5 sm:p-7 animate-hero-in-delay">
          <h2 className="text-sm sm:text-base font-extrabold text-[#032F27] mb-4">
            Start your booking
          </h2>
          <form
            onSubmit={handleStartBarSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
          >
            <div className="lg:col-span-4">
              <label className="block text-[11px] font-bold text-gray-500 mb-1.5">Route</label>
              <select
                value={selectedRouteLabel}
                onChange={(e) => handleSelectRouteOption(e.target.value)}
                className="w-full rounded-full border border-gray-200 py-2.5 px-4 text-xs sm:text-sm text-gray-700 bg-white focus:border-[#064B3B] focus:outline-none"
              >
                <option value="">Choose your route</option>
                {allRouteOptions.map((rt) => (
                  <option key={rt.label} value={rt.label}>
                    {rt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-gray-500 mb-1.5">Vehicle</label>
              <select
                value={bookingDraft.vehicleId}
                onChange={(e) => updateBookingDraft({ vehicleId: e.target.value })}
                className="w-full rounded-full border border-gray-200 py-2.5 px-4 text-xs sm:text-sm text-gray-700 bg-white focus:border-[#064B3B] focus:outline-none"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-gray-500 mb-1.5">
                Pickup date
              </label>
              <input
                type="date"
                value={bookingDraft.date}
                onChange={(e) => updateBookingDraft({ date: e.target.value })}
                className="w-full rounded-full border border-gray-200 py-2 px-3.5 text-xs sm:text-sm text-gray-700 bg-white focus:border-[#064B3B] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-gray-500 mb-1.5">
                Pickup time
              </label>
              <input
                type="time"
                value={bookingDraft.time}
                onChange={(e) => updateBookingDraft({ time: e.target.value })}
                className="w-full rounded-full border border-gray-200 py-2 px-3.5 text-xs sm:text-sm text-gray-700 bg-white focus:border-[#064B3B] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap"
              >
                Check and book
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Expandable Interactive 4-Step Booking Checkout Wizard */}
      <div ref={wizardRef} className="scroll-mt-24">
        {wizardOpen && (
          <section className="px-4 pb-14 animate-panel-in">
            <div className="max-w-5xl mx-auto">
              {/* Cart Switch Banner */}
              {cartItems.length > 0 && checkoutMode === 'single' && (
                <div className="mb-5 bg-[#EBF5F0] border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-[#064B3B]">
                    You currently have{' '}
                    <span className="font-extrabold">{cartItems.length} ride(s)</span> in your Ride Cart (
                    <span className="font-bold tabular-nums">{formatPrice(cartTotalSar)}</span>).
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutMode('cart');
                      setBookingStep(3);
                    }}
                    className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs px-4 py-2 rounded-full transition cursor-pointer self-start sm:self-auto"
                  >
                    Checkout Ride Cart Instead
                  </button>
                </div>
              )}

              {/* Stepper */}
              <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-6">
                {STEPS.map((s) => {
                  const isCompleted = bookingStep > s.num;
                  const isCurrent = bookingStep === s.num;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      disabled={s.num > bookingStep}
                      onClick={() => s.num < bookingStep && setBookingStep(s.num)}
                      className={`rounded-2xl p-3 sm:p-4 border text-left transition ${
                        isCurrent
                          ? 'bg-[#064B3B] text-white border-[#064B3B] shadow-md'
                          : isCompleted
                          ? 'bg-[#EBF5F0] text-[#064B3B] border-emerald-200 cursor-pointer'
                          : 'bg-white text-gray-400 border-gray-200 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            isCurrent ? 'text-[#F39A35]' : ''
                          }`}
                        >
                          Step {s.num}
                        </span>
                        {isCompleted && <Check className="w-4 h-4 text-emerald-700" />}
                      </div>
                      <div className="text-xs sm:text-sm font-bold truncate">{s.label}</div>
                    </button>
                  );
                })}
              </div>

              {/* Wizard Card */}
              <div key={bookingStep} className="bg-white rounded-3xl border border-gray-200 shadow-lg p-6 sm:p-9 animate-panel-in">
                {bookingStep === 1 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-[#064B3B] mb-1">
                          1. Confirm Your Journey Details
                        </h3>
                        <p className="text-xs text-gray-500">
                          Choose service type, pickup and drop-off locations, schedule, and group size.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWizardOpen(false)}
                        className="text-xs font-semibold text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        Hide Form
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'airport', label: 'Airport Transfer' },
                          { id: 'intercity', label: 'Intercity Ride' },
                          { id: 'ziyarat', label: 'Ziyarat Tour' },
                          { id: 'custom', label: 'Custom / Local' },
                        ] as { id: ServiceType; label: string }[]
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            updateBookingDraft({ serviceType: t.id, customBaseFareSar: undefined })
                          }
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            bookingDraft.serviceType === t.id
                              ? 'bg-[#064B3B] text-white border-[#064B3B]'
                              : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Pickup Location
                        </label>
                        <input
                          type="text"
                          list="location-presets"
                          value={bookingDraft.pickupLocation}
                          onChange={(e) =>
                            updateBookingDraft({
                              pickupLocation: e.target.value,
                              customBaseFareSar: undefined,
                            })
                          }
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.pickupLocation && (
                          <p className="text-xs text-red-600 mt-1">{errors.pickupLocation}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Drop-off Location
                        </label>
                        <input
                          type="text"
                          list="location-presets"
                          value={bookingDraft.dropoffLocation}
                          onChange={(e) =>
                            updateBookingDraft({
                              dropoffLocation: e.target.value,
                              customBaseFareSar: undefined,
                            })
                          }
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.dropoffLocation && (
                          <p className="text-xs text-red-600 mt-1">{errors.dropoffLocation}</p>
                        )}
                      </div>

                      <datalist id="location-presets">
                        {LOCATION_SUGGESTIONS.map((loc) => (
                          <option key={loc} value={loc} />
                        ))}
                      </datalist>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Pickup Date
                        </label>
                        <input
                          type="date"
                          value={bookingDraft.date}
                          onChange={(e) => updateBookingDraft({ date: e.target.value })}
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Pickup Time
                        </label>
                        <input
                          type="time"
                          value={bookingDraft.time}
                          onChange={(e) => updateBookingDraft({ time: e.target.value })}
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.time && <p className="text-xs text-red-600 mt-1">{errors.time}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Passengers
                        </label>
                        <select
                          value={bookingDraft.passengers}
                          onChange={(e) =>
                            updateBookingDraft({ passengers: Number(e.target.value) })
                          }
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm bg-white focus:border-[#064B3B] focus:outline-none"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15, 20, 22].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Passenger' : 'Passengers'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Luggage (Suitcases)
                        </label>
                        <select
                          value={bookingDraft.luggage}
                          onChange={(e) =>
                            updateBookingDraft({ luggage: Number(e.target.value) })
                          }
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm bg-white focus:border-[#064B3B] focus:outline-none"
                        >
                          {[0, 1, 2, 3, 4, 5, 6, 7, 10, 12, 18, 24].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Suitcase' : 'Suitcases'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 bg-[#FAFDFB] cursor-pointer hover:border-[#064B3B]/40 transition">
                        <input
                          type="checkbox"
                          checked={bookingDraft.includeMiqatStop}
                          onChange={(e) =>
                            updateBookingDraft({ includeMiqatStop: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#064B3B] rounded"
                        />
                        <span className="text-xs font-semibold text-gray-700">
                          Include 30-min Miqat Stop (Dhul Hulayfah / Taneem)
                        </span>
                      </label>
                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 bg-[#FAFDFB] cursor-pointer hover:border-[#064B3B]/40 transition">
                        <input
                          type="checkbox"
                          checked={bookingDraft.includeChildSeat}
                          onChange={(e) =>
                            updateBookingDraft({ includeChildSeat: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#064B3B] rounded"
                        />
                        <span className="text-xs font-semibold text-gray-700">
                          Request Complimentary Child Seat
                        </span>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EBF5F0] border border-emerald-200 rounded-2xl px-4 py-3 text-xs">
                      <span className="font-semibold text-[#064B3B]">
                        Estimated Fare ({selectedVehicle.name})
                      </span>
                      <span className="text-base font-extrabold text-[#064B3B] tabular-nums">
                        {formatPrice(singleRideFareSar)}
                      </span>
                    </div>
                  </div>
                )}

                {bookingStep === 2 && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-extrabold text-[#064B3B] mb-1">
                          2. Select Your Vehicle
                        </h3>
                        <p className="text-xs text-gray-500">
                          {bookingDraft.pickupLocation} → {bookingDraft.dropoffLocation} ({bookingDraft.passengers} pax)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddCurrentRideToCart}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064B3B] bg-[#EBF5F0] hover:bg-emerald-100 px-4 py-2 rounded-full transition cursor-pointer self-start sm:self-auto"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add Ride to Cart</span>
                      </button>
                    </div>

                    {errors.vehicleId && (
                      <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errors.vehicleId}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {vehicles.map((vehicle) => {
                        const isSelected = bookingDraft.vehicleId === vehicle.id;
                        const fareSar = bookingDraft.customBaseFareSar
                          ? Math.round(
                              (bookingDraft.customBaseFareSar * vehicle.fareMultiplier) / 10
                            ) * 10
                          : estimateFareSar(
                              bookingDraft.pickupLocation,
                              bookingDraft.dropoffLocation,
                              vehicle.id
                            );

                        return (
                          <div
                            key={vehicle.id}
                            onClick={() => {
                              setErrors({});
                              updateBookingDraft({ vehicleId: vehicle.id });
                            }}
                            className={`rounded-2xl border p-4 flex items-center gap-4 transition cursor-pointer ${
                              isSelected
                                ? 'border-[#064B3B] bg-[#F4F8F5] ring-2 ring-[#064B3B]/15'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}
                          >
                            <SafeImage
                              src={vehicle.images[0]}
                              alt={vehicle.name}
                              className="w-24 h-20 rounded-xl object-cover border border-gray-100 bg-white shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="text-sm font-extrabold text-[#064B3B] truncate">
                                  {vehicle.name}
                                </h4>
                                <span className="text-sm font-extrabold text-[#064B3B] tabular-nums shrink-0">
                                  {formatPrice(fareSar)}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 mb-2">{vehicle.category}</p>
                              <div className="flex gap-3 text-xs text-gray-600 tabular-nums">
                                <span className="flex items-center gap-1">
                                  <Users className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.seats}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Luggage className="w-3.5 h-3.5 text-[#F39A35]" /> {vehicle.luggageCount}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {bookingStep === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-xl font-extrabold text-[#064B3B] mb-1">
                        3. Passenger Information
                      </h3>
                      <p className="text-xs text-gray-500">
                        Provide contact details so our dispatch desk can coordinate pickup on WhatsApp.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={bookingDraft.passengerInfo.fullName}
                          onChange={(e) => updatePassengerInfo({ fullName: e.target.value })}
                          placeholder="e.g. Abdullah Al-Ghamdi"
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={bookingDraft.passengerInfo.email}
                          onChange={(e) => updatePassengerInfo({ email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Phone / WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          value={bookingDraft.passengerInfo.phone}
                          onChange={(e) => updatePassengerInfo({ phone: e.target.value })}
                          placeholder="+966 5X XXX XXXX"
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Flight Number (Optional)
                        </label>
                        <input
                          type="text"
                          value={bookingDraft.passengerInfo.flightNumber}
                          onChange={(e) => updatePassengerInfo({ flightNumber: e.target.value })}
                          placeholder="e.g. SV 112"
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Hotel Name / Terminal Gate
                        </label>
                        <input
                          type="text"
                          value={bookingDraft.passengerInfo.hotelName}
                          onChange={(e) => updatePassengerInfo({ hotelName: e.target.value })}
                          placeholder="e.g. Swissôtel Makkah / Terminal 1"
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Special Requests / Pickup Notes
                        </label>
                        <textarea
                          rows={2}
                          value={bookingDraft.passengerInfo.specialRequests}
                          onChange={(e) =>
                            updatePassengerInfo({ specialRequests: e.target.value })
                          }
                          placeholder="Wheelchair assistance, Zamzam water luggage, or preferred rest break..."
                          className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {bookingStep === 4 && (
                  <div className="space-y-6">
                    <div className="bg-[#FAF8EF] border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
                      <Info className="w-4 h-4 text-[#F39A35] shrink-0 mt-0.5" />
                      <span>
                        Review your itinerary and estimated fare below. Confirming saves your booking directly to our live dispatch desk.
                      </span>
                    </div>

                    {submitError && (
                      <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-7 bg-[#FAFDFB] border border-gray-200 rounded-2xl p-5 space-y-3 text-xs">
                        {checkoutMode === 'cart' && cartItems.length > 0 ? (
                          <div className="space-y-3">
                            <div className="font-extrabold text-sm text-[#064B3B]">
                              Multi-Ride Cart Bundle ({cartItems.length} Journeys)
                            </div>
                            {cartItems.map((item) => (
                              <div
                                key={item.id}
                                className="bg-white border border-gray-100 rounded-xl p-3 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2 font-bold text-[#064B3B]">
                                  <span>{item.title}</span>
                                  <span className="tabular-nums">{formatPrice(item.fareSar)}</span>
                                </div>
                                <div className="text-gray-600">
                                  {item.pickupLocation} → {item.dropoffLocation}
                                </div>
                                <div className="text-gray-500">
                                  {item.date} at {item.time} · {getVehicle(item.vehicleId).name} ·{' '}
                                  {item.passengers} pax
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <>
                            <div className="font-extrabold text-sm text-[#064B3B]">
                              {selectedVehicle.name} ({selectedVehicle.seats} Seats)
                            </div>
                            <div className="flex items-start gap-2 text-gray-700">
                              <MapPin className="w-4 h-4 text-[#064B3B] shrink-0" />
                              <span>
                                {bookingDraft.pickupLocation} → {bookingDraft.dropoffLocation}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-gray-600">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-[#F39A35]" /> {bookingDraft.date}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#F39A35]" /> {bookingDraft.time}
                              </span>
                              <span>
                                {bookingDraft.passengers} pax · {bookingDraft.luggage} bags
                              </span>
                            </div>
                            {(bookingDraft.includeMiqatStop || bookingDraft.includeChildSeat) && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {bookingDraft.includeMiqatStop && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                                    Miqat Stop Included
                                  </span>
                                )}
                                {bookingDraft.includeChildSeat && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                                    Child Seat Requested
                                  </span>
                                )}
                              </div>
                            )}
                          </>
                        )}

                        <div className="pt-2 border-t border-gray-100 space-y-1">
                          <div>
                            Passenger: <strong>{bookingDraft.passengerInfo.fullName}</strong> (
                            {bookingDraft.passengerInfo.phone})
                          </div>
                          {bookingDraft.passengerInfo.hotelName && (
                            <div className="text-gray-600">
                              Hotel / Gate: {bookingDraft.passengerInfo.hotelName}
                            </div>
                          )}
                          {bookingDraft.passengerInfo.flightNumber && (
                            <div className="text-gray-600">
                              Flight: {bookingDraft.passengerInfo.flightNumber}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="lg:col-span-5 bg-[#EBF5F0] border border-emerald-200 rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#064B3B]">Estimated Fare</span>
                          <span className="text-2xl font-extrabold text-[#064B3B] tabular-nums">
                            {formatPrice(totalOrderSar)}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600">
                          Pay directly on pickup. Fuel &amp; airport parking included.
                        </p>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={handleConfirmBooking}
                          className="w-full bg-[#F39A35] hover:bg-[#df8724] disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-3 rounded-full shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>{isSubmitting ? 'Saving Booking...' : 'Confirm Booking'}</span>
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-7 pt-5 border-t border-gray-100 flex items-center justify-between gap-4">
                  {bookingStep > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="px-5 py-2.5 rounded-full border border-gray-300 hover:border-[#064B3B] text-xs font-bold text-gray-700 hover:text-[#064B3B] transition inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {bookingStep < 4 && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs sm:text-sm py-2.5 px-6 rounded-full shadow transition inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* CAR RENTAL WITH DRIVER — Choose Your Car Grid */}
      <section className="py-10 sm:py-14 px-4 max-w-6xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
              <span className="w-8 h-px bg-[#F39A35]/60" />
              <span>CAR RENTAL WITH DRIVER</span>
              <span className="w-8 h-px bg-[#F39A35]/60" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-2">
              Choose Your Car
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Pick the vehicle for your trip, then select your route and trip details on the next page.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((car, idx) => (
            <RevealOnScroll key={car.id} delayMs={(idx % 3) * 80} intensity="strong">
              <div className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#064B3B]/35 transition-all duration-300 flex flex-col justify-between h-full">
                <div>
                  <div className="h-48 sm:h-52 bg-gray-100 overflow-hidden">
                    <SafeImage
                      src={car.images[0]}
                      alt={car.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#032F27] mb-1.5">
                      {car.name}
                    </h3>
                    <p className="text-xs text-gray-500 mb-5 tabular-nums">
                      Doors: {car.doors} &nbsp;&nbsp; Seats: {car.seats} &nbsp;&nbsp; Luggage:{' '}
                      {car.luggageLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectCarCard(car.id)}
                      className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 px-5 rounded-full shadow-sm hover:shadow-md transition-all duration-200 inline-flex items-center gap-2 cursor-pointer group-hover:translate-x-0.5"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS — 4 steps to booking a ride */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <div className="text-center mb-12">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
              HOW IT WORKS
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-2">
              4 steps to booking a ride
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Booking takes a few minutes. We confirm every ride with you before you travel.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
              desc: 'Add it to your cart and confirm. We check the details and confirm your fare on WhatsApp.',
            },
            {
              num: '04',
              title: 'Enjoy your ride',
              desc: 'Your driver is ready at the agreed time. Pay on pickup and travel in comfort.',
            },
          ].map((step, i) => (
            <RevealOnScroll key={step.num} delayMs={i * 90} intensity="strong">
              <div className="group h-full bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-lg hover:-translate-y-1.5 hover:border-[#F39A35]/40 transition-all duration-300">
                <span className="text-4xl font-extrabold text-[#F39A35]/35 group-hover:text-[#F39A35] group-hover:scale-105 origin-left block mb-3 font-serif transition-all duration-300">
                  {step.num}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-[#032F27] mb-2">
                  {step.title}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* ROUTES WE COVER — Popular Route Pill Bank */}
      <section className="py-14 px-4 max-w-5xl mx-auto">
        <RevealOnScroll intensity="subtle">
          <div className="text-center mb-10">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-2">
              ROUTES WE COVER
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032F27] mb-2">
              Choose from our popular routes
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
              Select any of these when you book. Need something else? Choose Other route and tell us what you need.
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={100} intensity="normal">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {allRouteOptions.map((rt) => {
              const active = selectedRouteLabel === rt.label;
              return (
                <button
                  key={rt.label}
                  type="button"
                  onClick={() => handleSelectRouteOption(rt.label, 1)}
                  className={`px-4 py-2 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                    active
                      ? 'bg-[#064B3B] text-white border-[#064B3B] shadow-md'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#F39A35] hover:text-[#064B3B] shadow-2xs'
                  }`}
                >
                  {rt.label}
                </button>
              );
            })}
          </div>
        </RevealOnScroll>
      </section>

      {/* TRACK YOUR BOOKING / ORDER STATUS LOOKUP */}
      <section id="track-booking" className="py-12 px-4 max-w-4xl mx-auto">
        <RevealOnScroll intensity="normal">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
            <div className="text-center mb-6">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] mb-1">
                ORDER STATUS
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#032F27]">
                Track Your Existing Booking
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Enter your booking reference (e.g. SRM-2026-104821) or phone number to see live driver dispatch updates.
              </p>
            </div>

            <form
              onSubmit={handleTrackOrder}
              className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  placeholder="Booking reference or phone number..."
                  className="w-full rounded-full border border-gray-200 py-2.5 pl-10 pr-4 text-xs sm:text-sm focus:border-[#064B3B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={trackLoading}
                className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs px-6 py-2.5 rounded-full transition cursor-pointer shrink-0"
              >
                {trackLoading ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {trackSearched && (
              <div className="mt-6 space-y-3 animate-panel-in">
                {trackResults.length === 0 ? (
                  <p className="text-center text-xs text-gray-500 py-4">
                    No matching booking found for &ldquo;{trackQuery}&rdquo;. Check your reference or contact us on WhatsApp.
                  </p>
                ) : (
                  trackResults.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-emerald-100 bg-[#FAFDFB] p-4 sm:p-5 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                        <div>
                          <span className="font-extrabold text-sm text-[#064B3B] tabular-nums mr-3">
                            {item.reference}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            {item.status}
                          </span>
                        </div>
                        <span className="font-extrabold text-sm text-[#064B3B] tabular-nums">
                          {formatPrice(item.totalFareSar)}
                        </span>
                      </div>

                      <div className="text-gray-700 space-y-1">
                        <div>
                          Passenger: <strong>{item.passengerName}</strong>
                        </div>
                        {item.rides.map((r) => (
                          <div key={r.id} className="text-gray-600">
                            {r.pickupLocation} → {r.dropoffLocation} ({r.date} at {r.time})
                          </div>
                        ))}
                      </div>

                      {item.driverNotes && (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-amber-900 font-medium">
                          Dispatch / Driver Update: {item.driverNotes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </RevealOnScroll>
      </section>

      <CtaBanner
        title="Need a consultation?"
        subtitle="Not sure which route fits your plan? Message us and we will help you choose."
      />
    </div>
  );
};
