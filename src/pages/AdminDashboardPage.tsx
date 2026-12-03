import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CarFront,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Database,
  DollarSign,
  Download,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Route,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { AdminAuthStatus, useApp } from '../context/AppContext';
import { VEHICLE_CATEGORIES } from '../data/fleet';
import { STITCH_IMAGES } from '../data/images';
import {
  SUPABASE_PERMISSIONS_FIX_SQL,
  SUPABASE_SQL_SCHEMA,
} from '../data/supabaseBlueprint';
import {
  BookingStatus,
  FaqCategory,
  TransferRoute,
  VehicleCategory,
  ZiyaratRegion,
} from '../types';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'messages'
  | 'routes'
  | 'fleet'
  | 'ziyarat'
  | 'content'
  | 'settings'
  | 'database';

const STATUS_OPTIONS: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Driver Assigned',
  'Completed',
  'Cancelled',
];

const STATUS_STYLE: Record<BookingStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-emerald-100 text-emerald-800',
  'Driver Assigned': 'bg-sky-100 text-sky-800',
  Completed: 'bg-green-100 text-green-900',
  Cancelled: 'bg-red-100 text-red-700',
};

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

export const AdminDashboardPage: React.FC = () => {
  const {
    adminEmail,
    isAdminAuthenticated,
    getAdminAuthStatus,
    setupAdminAccount,
    loginAdmin,
    logoutAdmin,
    refreshAdminDashboard,
    bookings,
    updateBookingStatus,
    deleteBookingRecord,
    contactMessages,
    markContactMessageRead,
    deleteContactMessage,
    routes,
    addRoute,
    updateRoute,
    deleteRoute,
    vehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    ziyaratPackages,
    addZiyaratPackage,
    updateZiyaratPackage,
    deleteZiyaratPackage,
    faqs,
    addFaq,
    deleteFaq,
    testimonials,
    addTestimonial,
    deleteTestimonial,
    siteSettings,
    updateSiteSettings,
    formatPrice,
    resetAllDemoData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Auth Gate State
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [adminEmailInput, setAdminEmailInput] = useState('admin@sarmadcabs.com');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminConfirmPasswordInput, setAdminConfirmPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [gateError, setGateError] = useState('');

  // Dashboard UI State
  const [copiedSql, setCopiedSql] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // Booking Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'All' | BookingStatus>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Message Filters
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [messageSearch, setMessageSearch] = useState('');

  // New Route Form
  const [newRoute, setNewRoute] = useState<{
    type: 'airport' | 'intercity' | 'local';
    from: string;
    to: string;
    distanceKm: number;
    durationLabel: string;
    baseFareSar: number;
    viaStop: string;
  }>({
    type: 'intercity',
    from: 'Jeddah',
    to: 'Taif',
    distanceKm: 170,
    durationLabel: '2 hrs 15 mins',
    baseFareSar: 320,
    viaStop: '',
  });

  // New Vehicle Form
  const [newVehicle, setNewVehicle] = useState<{
    name: string;
    category: VehicleCategory;
    seats: number;
    luggageCount: number;
    startingFareSar: number;
    fareMultiplier: number;
    shortDescription: string;
  }>({
    name: '',
    category: 'Premium SUVs',
    seats: 7,
    luggageCount: 6,
    startingFareSar: 390,
    fareMultiplier: 1.75,
    shortDescription: '',
  });

  // New Ziyarat Form
  const [newZiyarat, setNewZiyarat] = useState<{
    region: ZiyaratRegion;
    title: string;
    subtitle: string;
    duration: string;
    baseFareSar: number;
    stopsText: string;
    description: string;
  }>({
    region: 'Makkah',
    title: '',
    subtitle: '',
    duration: '4 Hours',
    baseFareSar: 250,
    stopsText: 'Jabal al-Nour, Plains of Arafat, Mina',
    description: '',
  });

  // New FAQ Form
  const [newFaq, setNewFaq] = useState<{
    category: FaqCategory;
    question: string;
    answer: string;
  }>({
    category: 'Booking',
    question: '',
    answer: '',
  });

  // New Testimonial Form
  const [newReview, setNewReview] = useState<{
    name: string;
    tripTag: string;
    rating: number;
    quote: string;
  }>({
    name: '',
    tripTag: 'Jeddah Airport to Makkah Hotel',
    rating: 5,
    quote: '',
  });

  useEffect(() => {
    if (isAdminAuthenticated) return;
    let active = true;
    setAuthChecking(true);
    getAdminAuthStatus()
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        if (status.adminEmail) {
          setAdminEmailInput(status.adminEmail);
        }
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, [isAdminAuthenticated, getAdminAuthStatus]);

  // Server-backed Auth Gate
  if (!isAdminAuthenticated) {
    const isConfigured = authStatus?.configured ?? true;

    const handleAuthSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setGateError('');

      const cleanEmail = adminEmailInput.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setGateError('Please enter a valid administrator email address.');
        return;
      }

      if (!isConfigured) {
        if (adminPasswordInput.length < 8) {
          setGateError('Admin password must be at least 8 characters long.');
          return;
        }
        if (adminPasswordInput !== adminConfirmPasswordInput) {
          setGateError('Passwords do not match. Please confirm your admin password.');
          return;
        }
        setAuthSubmitting(true);
        try {
          await setupAdminAccount(cleanEmail, adminPasswordInput);
          setAdminPasswordInput('');
          setAdminConfirmPasswordInput('');
        } catch (err) {
          setGateError(
            err instanceof Error ? err.message : 'Unable to create admin account.'
          );
        } finally {
          setAuthSubmitting(false);
        }
        return;
      }

      if (!adminPasswordInput) {
        setGateError('Please enter your admin password.');
        return;
      }

      setAuthSubmitting(true);
      try {
        await loginAdmin(cleanEmail, adminPasswordInput);
        setAdminPasswordInput('');
      } catch (err) {
        setGateError(err instanceof Error ? err.message : 'Invalid admin credentials.');
      } finally {
        setAuthSubmitting(false);
      }
    };

    return (
      <section className="min-h-[80vh] bg-[#FAFCF8] py-14 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8">
          <div className="w-12 h-12 rounded-2xl bg-[#064B3B] text-[#F39A35] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-center mb-6">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-1">
              {authChecking
                ? 'CHECKING SERVER AUTH'
                : isConfigured
                ? 'ADMIN ACCESS REQUIRED'
                : 'FIRST-RUN ADMIN SETUP'}
            </span>
            <h1 className="text-2xl font-extrabold text-[#064B3B]">
              Sarmad Cabs Admin Portal
            </h1>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
              {isConfigured
                ? 'Sign in with your administrator credentials verified by the server.'
                : 'Claim your /admin portal by setting a secure administrator email and password (stored hashed on the server).'}
            </p>
          </div>

          {authStatus && !authStatus.backendOnline && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>
                Direct Supabase Cloud Connected. Enter admin email and passcode (<code className="bg-emerald-100 font-bold px-1 rounded text-emerald-900">sarmad2026</code>) to access the operations portal.
              </span>
            </div>
          )}

          {gateError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{gateError}</span>
            </div>
          )}

          {authChecking ? (
            <div className="py-8 text-center text-xs text-gray-500 font-semibold">
              Verifying backend authentication status...
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Admin Email Address
                </label>
                <input
                  type="email"
                  required
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  placeholder="Enter administrator email"
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {isConfigured ? 'Admin Password' : 'Create Admin Password (min 8 chars)'}
                </label>
                <input
                  type="password"
                  required
                  minLength={isConfigured ? 1 : 8}
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder={isConfigured ? 'Enter admin password' : 'Minimum 8 characters'}
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                />
              </div>

              {!isConfigured && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Confirm Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={adminConfirmPasswordInput}
                    onChange={(e) => setAdminConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full bg-[#064B3B] hover:bg-[#032F27] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-full shadow transition cursor-pointer"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : isConfigured
                  ? 'Verify & Open Admin Dashboard'
                  : 'Create Admin Account & Open Portal'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-gray-100 space-y-2.5 text-center">
            <p className="text-[11px] text-gray-500 leading-relaxed">
              You can also manage credentials via environment variables{' '}
              <code className="bg-gray-100 px-1 rounded">ADMIN_EMAIL</code> and{' '}
              <code className="bg-gray-100 px-1 rounded">ADMIN_PASSCODE</code> in Settings.
            </p>
            <div className="flex items-center justify-center text-xs font-bold pt-1">
              <Link to="/" className="text-[#064B3B] hover:underline">
                Back to Website
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Admin Dashboard Metrics & Helpers
  const totalRevenueSar = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.totalFareSar, 0);
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const unreadMessagesCount = contactMessages.filter((m) => !m.isRead).length;

  const filteredBookings = bookings.filter((b) => {
    const matchStatus = bookingStatusFilter === 'All' || b.status === bookingStatusFilter;
    const q = bookingSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      b.reference.toLowerCase().includes(q) ||
      b.passengerInfo.fullName.toLowerCase().includes(q) ||
      b.passengerInfo.phone.toLowerCase().includes(q) ||
      b.rides.some(
        (r) =>
          r.pickupLocation.toLowerCase().includes(q) ||
          r.dropoffLocation.toLowerCase().includes(q)
      );
    return matchStatus && matchSearch;
  });

  const filteredMessages = contactMessages.filter((m) => {
    if (messageFilter === 'unread' && m.isRead) return false;
    if (messageFilter === 'read' && !m.isRead) return false;
    const q = messageSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAdminDashboard();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleResetDemo = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    await resetAllDemoData();
  };

  const handleSaveDispatchNote = async (bookingId: string, status: BookingStatus, note: string) => {
    await updateBookingStatus(bookingId, status, note);
    setSavedNoteId(bookingId);
    setTimeout(() => {
      setSavedNoteId((prev) => (prev === bookingId ? null : prev));
    }, 2500);
  };

  const handleExportBookingsCsv = () => {
    const headers = [
      'Reference',
      'Status',
      'Created At',
      'Passenger Name',
      'Phone',
      'Email',
      'Hotel / Terminal',
      'Flight',
      'Rides',
      'Total Fare SAR',
      'Driver Notes',
    ];
    const rows = filteredBookings.map((b) => [
      b.reference,
      b.status,
      b.createdAt,
      b.passengerInfo.fullName,
      b.passengerInfo.phone,
      b.passengerInfo.email,
      b.passengerInfo.hotelName || '',
      b.passengerInfo.flightNumber || '',
      b.rides.map((r) => `${r.title} (${r.date} ${r.time})`).join(' | '),
      b.totalFareSar,
      b.driverNotes || '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sarmad-cabs-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoute.from.trim() || !newRoute.to.trim()) return;
    const created: TransferRoute = {
      id: `rt-${Date.now()}`,
      type: newRoute.type,
      from: newRoute.from.trim(),
      to: newRoute.to.trim(),
      label: `${newRoute.from.trim()} to ${newRoute.to.trim()}`,
      distanceKm: Number(newRoute.distanceKm) || 100,
      durationLabel: newRoute.durationLabel || '2 hrs',
      baseFareSar: Number(newRoute.baseFareSar) || 200,
      popular: true,
      viaStop: newRoute.viaStop.trim() || undefined,
      highlights: ['Private door-to-door chauffeur ride', 'Fixed agreed fare'],
      image: STITCH_IMAGES.serviceIntercity,
    };
    addRoute(created);
    setNewRoute({ ...newRoute, from: '', to: '', viaStop: '' });
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicle.name.trim()) return;
    const slug = newVehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    addVehicle({
      id: `${slug}-${Date.now()}`,
      slug: `${slug}-${Date.now()}`,
      name: newVehicle.name.trim(),
      category: newVehicle.category,
      tagline: newVehicle.category,
      seats: Number(newVehicle.seats) || 4,
      doors: 4,
      luggageCount: Number(newVehicle.luggageCount) || 4,
      luggageLabel: `${newVehicle.luggageCount} suitcases`,
      startingFareSar: Number(newVehicle.startingFareSar) || 250,
      fareMultiplier: Number(newVehicle.fareMultiplier) || 1.2,
      images: [STITCH_IMAGES.stariaMain],
      features: [
        'Private ride with professional driver',
        'Air-conditioned & sanitized cabin',
        'Pre-booked fixed rate',
      ],
      shortDescription:
        newVehicle.shortDescription.trim() ||
        'Modern air-conditioned vehicle ready for airport, intercity, and Ziyarat rides.',
      fullDescription:
        newVehicle.shortDescription.trim() ||
        'Modern air-conditioned vehicle ready for airport, intercity, and Ziyarat rides across Saudi Arabia.',
      idealFor: ['Airport transfers', 'Intercity rides'],
    });
    setNewVehicle({ ...newVehicle, name: '', shortDescription: '' });
  };

  const handleAddZiyarat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZiyarat.title.trim()) return;
    const slug = newZiyarat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    addZiyaratPackage({
      id: `${slug}-${Date.now()}`,
      slug: `${slug}-${Date.now()}`,
      region: newZiyarat.region,
      title: newZiyarat.title.trim(),
      subtitle: newZiyarat.subtitle.trim() || `${newZiyarat.region} Guided Tour`,
      duration: newZiyarat.duration || '4 Hours',
      baseFareSar: Number(newZiyarat.baseFareSar) || 220,
      description:
        newZiyarat.description.trim() ||
        'Private guided Ziyarat excursion with patient waiting time at every landmark.',
      stops: newZiyarat.stopsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      includes: ['Hotel pickup & drop-off', 'Private AC vehicle', 'Patient waiting time'],
      image: STITCH_IMAGES.serviceZiyarat,
      recommendedVehicleIds: ['hyundai-staria', 'toyota-camry'],
    });
    setNewZiyarat({ ...newZiyarat, title: '', subtitle: '', description: '' });
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    addFaq({
      id: `faq-${Date.now()}`,
      category: newFaq.category,
      question: newFaq.question.trim(),
      answer: newFaq.answer.trim(),
    });
    setNewFaq({ ...newFaq, question: '', answer: '' });
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name.trim() || !newReview.quote.trim()) return;
    addTestimonial({
      id: `rev-${Date.now()}`,
      name: newReview.name.trim(),
      tripTag: newReview.tripTag.trim() || 'Private Transfer Guest',
      quote: newReview.quote.trim(),
      rating: Math.min(5, Math.max(1, Number(newReview.rating) || 5)),
      image: STITCH_IMAGES.pilgrimsReview,
    });
    setNewReview({
      name: '',
      tripTag: 'Jeddah Airport to Makkah Hotel',
      rating: 5,
      quote: '',
    });
  };

  const handleCopySql = () => {
    navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const tabs: { id: AdminTab; label: string; badge?: number; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'bookings',
      label: `Bookings (${bookings.length})`,
      badge: pendingCount > 0 ? pendingCount : undefined,
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      id: 'messages',
      label: `Messages (${contactMessages.length})`,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
      icon: <MessageSquare className="w-4 h-4" />,
    },
    { id: 'routes', label: `Routes (${routes.length})`, icon: <Route className="w-4 h-4" /> },
    { id: 'fleet', label: `Fleet (${vehicles.length})`, icon: <CarFront className="w-4 h-4" /> },
    {
      id: 'ziyarat',
      label: `Ziyarat (${ziyaratPackages.length})`,
      icon: <Landmark className="w-4 h-4" />,
    },
    { id: 'content', label: 'FAQs & Reviews', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'settings', label: 'Site Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'database', label: 'Database & Security', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8F5] pb-16">
      {/* Top Admin Header Strip */}
      <div className="bg-[#064B3B] text-white py-6 px-4 border-b border-emerald-900">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F39A35] mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Control Center (/admin)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Sarmad Cabs Operations &amp; CMS
            </h1>
            <p className="text-xs text-emerald-100 mt-0.5">
              Signed in as <span className="font-bold text-white">{adminEmail || 'Admin'}</span>. All bookings, messages, and catalog updates sync with the server.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer text-white"
            >
              <span>← View Public Website</span>
            </Link>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className={`px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                confirmReset
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{confirmReset ? 'Click Again to Confirm Reset' : 'Reset Demo Data'}</span>
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-4 py-2 rounded-full bg-[#F39A35] hover:bg-[#df8724] text-white text-xs font-bold transition cursor-pointer"
            >
              Sign Out Admin
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1.5 overflow-x-auto hide-scrollbar py-2.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#064B3B] text-white shadow-xs'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-[#064B3B]'
                }`}
              >
                <span className={active ? 'text-[#F39A35]' : ''}>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#F39A35] text-white text-[10px] font-extrabold leading-none">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-8 space-y-8">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase mb-2">
                  <span>Total Bookings</span>
                  <ClipboardList className="w-4 h-4 text-[#F39A35]" />
                </div>
                <div className="text-3xl font-extrabold text-[#064B3B] tabular-nums">
                  {bookings.length}
                </div>
                <p className="text-xs text-amber-700 font-semibold mt-1">
                  {pendingCount} pending confirmation
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase mb-2">
                  <span>Estimated Revenue</span>
                  <DollarSign className="w-4 h-4 text-[#F39A35]" />
                </div>
                <div className="text-3xl font-extrabold text-[#064B3B] tabular-nums">
                  {formatPrice(totalRevenueSar)}
                </div>
                <p className="text-xs text-gray-500 mt-1">Active non-cancelled bookings</p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase mb-2">
                  <span>Customer Inquiries</span>
                  <MessageSquare className="w-4 h-4 text-[#F39A35]" />
                </div>
                <div className="text-3xl font-extrabold text-[#064B3B] tabular-nums">
                  {contactMessages.length}
                </div>
                <p className="text-xs text-amber-700 font-semibold mt-1">
                  {unreadMessagesCount} unread message(s)
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase mb-2">
                  <span>Fleet &amp; Routes</span>
                  <CarFront className="w-4 h-4 text-[#F39A35]" />
                </div>
                <div className="text-3xl font-extrabold text-[#064B3B] tabular-nums">
                  {vehicles.length} / {routes.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">Vehicles &amp; active routes</p>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Recent Bookings Preview */}
              <div className="xl:col-span-8 bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#064B3B]">Recent Ride Bookings</h2>
                    <p className="text-xs text-gray-500">
                      New submissions from the booking page appear here automatically.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs font-bold text-[#F39A35] hover:text-[#064B3B] cursor-pointer"
                  >
                    Manage All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F4F8F5] text-[#064B3B] font-bold uppercase">
                      <tr>
                        <th className="py-3 px-5">Reference</th>
                        <th className="py-3 px-5">Passenger</th>
                        <th className="py-3 px-5">Pickup &amp; Route</th>
                        <th className="py-3 px-5">Fare</th>
                        <th className="py-3 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {bookings.slice(0, 6).map((bk) => (
                        <tr key={bk.id} className="hover:bg-gray-50/70">
                          <td className="py-3.5 px-5 font-bold text-[#064B3B] tabular-nums">
                            {bk.reference}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-gray-800">{bk.passengerInfo.fullName}</div>
                            <div className="text-gray-500">{bk.passengerInfo.phone}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            {bk.rides.map((r) => (
                              <div key={r.id} className="mb-1 last:mb-0">
                                <span className="font-semibold text-gray-800">{r.title}</span>
                                <span className="text-gray-500 block">
                                  {r.date} at {r.time}
                                </span>
                              </div>
                            ))}
                          </td>
                          <td className="py-3.5 px-5 font-extrabold text-[#064B3B] tabular-nums">
                            {formatPrice(bk.totalFareSar)}
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                STATUS_STYLE[bk.status]
                              }`}
                            >
                              {bk.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Inquiries Preview */}
              <div className="xl:col-span-4 bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#064B3B]">Latest Inquiries</h2>
                    <p className="text-xs text-gray-500">From Contact Us page</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className="text-xs font-bold text-[#F39A35] hover:text-[#064B3B] cursor-pointer"
                  >
                    Inbox →
                  </button>
                </div>
                <div className="divide-y divide-gray-100 flex-1">
                  {contactMessages.length === 0 ? (
                    <div className="p-6 text-xs text-gray-500 text-center">
                      No inquiries received yet.
                    </div>
                  ) : (
                    contactMessages.slice(0, 4).map((msg) => (
                      <div key={msg.id} className="p-4 space-y-1 hover:bg-gray-50/70">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#064B3B] truncate">
                            {msg.name}
                          </span>
                          {!msg.isRead && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                              Unread
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-gray-700 truncate">
                          {msg.subject}
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-2">{msg.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search reference, passenger name, phone, or route..."
                  className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:border-[#064B3B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...STATUS_OPTIONS] as ('All' | BookingStatus)[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        bookingStatusFilter === st
                          ? 'bg-[#064B3B] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportBookingsCsv}
                  className="px-3.5 py-1.5 rounded-full bg-[#F39A35] hover:bg-[#df8724] text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {filteredBookings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-xs text-gray-500">
                  No bookings match the selected filters.
                </div>
              ) : (
                filteredBookings.map((bk) => {
                  const noteVal =
                    noteDrafts[bk.id] !== undefined ? noteDrafts[bk.id] : bk.driverNotes || '';

                  return (
                    <div
                      key={bk.id}
                      className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-sm font-extrabold text-[#064B3B] tabular-nums">
                            {bk.reference}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              STATUS_STYLE[bk.status]
                            }`}
                          >
                            {bk.status}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            Created: {bk.createdAt}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-base font-extrabold text-[#064B3B] tabular-nums mr-2">
                            {formatPrice(bk.totalFareSar)}
                          </span>
                          <select
                            value={bk.status}
                            onChange={(e) =>
                              updateBookingStatus(bk.id, e.target.value as BookingStatus)
                            }
                            aria-label={`Change status for ${bk.reference}`}
                            className="text-xs font-bold rounded-lg border border-gray-200 py-1.5 px-2.5 bg-gray-50 focus:border-[#064B3B] focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteBookingRecord(bk.id)}
                            aria-label="Delete booking"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                        <div className="lg:col-span-4 space-y-1 text-gray-600">
                          <div className="font-bold text-[#064B3B] uppercase text-[10px]">
                            Passenger Details
                          </div>
                          <div className="font-bold text-gray-800">{bk.passengerInfo.fullName}</div>
                          <div>{bk.passengerInfo.phone}</div>
                          <div>{bk.passengerInfo.email}</div>
                          {bk.passengerInfo.hotelName && (
                            <div>Hotel / Terminal: {bk.passengerInfo.hotelName}</div>
                          )}
                          {bk.passengerInfo.flightNumber && (
                            <div>Flight: {bk.passengerInfo.flightNumber}</div>
                          )}
                          {bk.passengerInfo.specialRequests && (
                            <div className="text-amber-800 bg-amber-50 p-2 rounded-lg mt-1">
                              Note: {bk.passengerInfo.specialRequests}
                            </div>
                          )}
                        </div>

                        <div className="lg:col-span-4 space-y-2">
                          <div className="font-bold text-[#064B3B] uppercase text-[10px]">
                            Ride Itinerary ({bk.rides.length})
                          </div>
                          {bk.rides.map((r) => (
                            <div
                              key={r.id}
                              className="bg-[#FAFDFB] border border-gray-100 rounded-xl p-2.5"
                            >
                              <div className="font-bold text-[#064B3B]">{r.title}</div>
                              <div className="text-gray-600">
                                {r.pickupLocation} → {r.dropoffLocation}
                              </div>
                              <div className="text-gray-500 flex flex-wrap items-center gap-3 mt-1">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3 h-3" /> {r.date} {r.time}
                                </span>
                                <span>{r.passengers} pax</span>
                                {r.includeMiqatStop && (
                                  <span className="text-[#F39A35] font-semibold">Miqat Stop</span>
                                )}
                                {r.includeChildSeat && (
                                  <span className="text-[#064B3B] font-semibold">Child Seat</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="lg:col-span-4 space-y-2">
                          <div className="font-bold text-[#064B3B] uppercase text-[10px]">
                            Driver / Dispatch Assignment Note
                          </div>
                          <textarea
                            rows={2}
                            value={noteVal}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [bk.id]: e.target.value }))
                            }
                            placeholder="Assign driver name, plate number, or pickup gate note..."
                            className="w-full rounded-xl border border-gray-200 p-2.5 text-xs focus:border-[#064B3B] focus:outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveDispatchNote(bk.id, bk.status, noteVal)}
                              className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-[11px] px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Save Dispatch Note
                            </button>
                            {savedNoteId === bk.id && (
                              <span className="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Saved
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* MESSAGES / INQUIRIES TAB */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={messageSearch}
                  onChange={(e) => setMessageSearch(e.target.value)}
                  placeholder="Search sender, phone, email, or message..."
                  className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:border-[#064B3B] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(['all', 'unread', 'read'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setMessageFilter(f)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold capitalize transition cursor-pointer ${
                      messageFilter === f
                        ? 'bg-[#064B3B] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f === 'unread' ? `Unread (${unreadMessagesCount})` : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredMessages.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-xs text-gray-500">
                  No contact messages match your filter.
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const cleanPhoneDigits = msg.phone.replace(/\D/g, '');
                  return (
                    <div
                      key={msg.id}
                      className={`bg-white rounded-2xl border p-5 shadow-xs space-y-3 ${
                        msg.isRead ? 'border-gray-200' : 'border-amber-300 bg-amber-50/20'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-extrabold text-[#064B3B]">{msg.name}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              msg.isRead
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {msg.isRead ? 'Read' : 'Unread'}
                          </span>
                          <span className="text-[11px] text-gray-400">{msg.createdAt}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => markContactMessageRead(msg.id, !msg.isRead)}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 hover:border-[#064B3B] text-[11px] font-bold text-[#064B3B] transition cursor-pointer"
                          >
                            {msg.isRead ? 'Mark Unread' : 'Mark as Read'}
                          </button>
                          {cleanPhoneDigits && (
                            <a
                              href={`https://wa.me/${cleanPhoneDigits}?text=${encodeURIComponent(
                                `Assalamu Alaikum ${msg.name}, thank you for contacting Sarmad Cabs regarding "${msg.subject}".`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb857] text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                          {msg.email && (
                            <a
                              href={`mailto:${msg.email}?subject=${encodeURIComponent(
                                `Re: ${msg.subject}`
                              )}`}
                              className="px-3 py-1.5 rounded-lg bg-[#064B3B] hover:bg-[#032F27] text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Email</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteContactMessage(msg.id)}
                            aria-label="Delete message"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="font-bold text-[#064B3B]">Subject: {msg.subject}</div>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                          {msg.message}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-gray-500">
                          {msg.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#F39A35]" />
                              {msg.phone}
                            </span>
                          )}
                          {msg.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3 text-[#F39A35]" />
                              {msg.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ROUTES & FARES TAB */}
        {activeTab === 'routes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <form
                onSubmit={handleAddRoute}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-extrabold text-[#064B3B] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#F39A35]" />
                  <span>Add New Route</span>
                </h2>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Type</label>
                  <select
                    value={newRoute.type}
                    onChange={(e) =>
                      setNewRoute({
                        ...newRoute,
                        type: e.target.value as 'airport' | 'intercity' | 'local',
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs bg-white"
                  >
                    <option value="airport">Airport Transfer</option>
                    <option value="intercity">Intercity</option>
                    <option value="local">Local / Train Station</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">From *</label>
                    <input
                      type="text"
                      required
                      value={newRoute.from}
                      onChange={(e) => setNewRoute({ ...newRoute, from: e.target.value })}
                      placeholder="Jeddah"
                      className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">To *</label>
                    <input
                      type="text"
                      required
                      value={newRoute.to}
                      onChange={(e) => setNewRoute({ ...newRoute, to: e.target.value })}
                      placeholder="Taif"
                      className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Base SAR *
                    </label>
                    <input
                      type="number"
                      required
                      min={50}
                      value={newRoute.baseFareSar}
                      onChange={(e) =>
                        setNewRoute({ ...newRoute, baseFareSar: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Dist (km)
                    </label>
                    <input
                      type="number"
                      value={newRoute.distanceKm}
                      onChange={(e) =>
                        setNewRoute({ ...newRoute, distanceKm: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={newRoute.durationLabel}
                      onChange={(e) =>
                        setNewRoute({ ...newRoute, durationLabel: e.target.value })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-2.5 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 rounded-full transition cursor-pointer"
                >
                  Save Route to Site
                </button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {routes.map((rt) => (
                <div
                  key={rt.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F39A35]">
                      {rt.type} · {rt.distanceKm} km · {rt.durationLabel}
                    </span>
                    <h3 className="text-sm font-extrabold text-[#064B3B]">{rt.label}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-gray-500">Base SAR:</span>
                      <input
                        type="number"
                        value={rt.baseFareSar}
                        onChange={(e) =>
                          updateRoute(rt.id, { baseFareSar: Number(e.target.value) || 0 })
                        }
                        className="w-20 rounded-lg border border-gray-200 py-1 px-2 text-xs font-bold text-[#064B3B] tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteRoute(rt.id)}
                      aria-label={`Delete ${rt.label}`}
                      className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FLEET TAB */}
        {activeTab === 'fleet' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <form
                onSubmit={handleAddVehicle}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-extrabold text-[#064B3B] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#F39A35]" />
                  <span>Add New Vehicle</span>
                </h2>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Vehicle Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newVehicle.name}
                    onChange={(e) => setNewVehicle({ ...newVehicle, name: e.target.value })}
                    placeholder="e.g. Ford Taurus Titanium"
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={newVehicle.category}
                    onChange={(e) =>
                      setNewVehicle({
                        ...newVehicle,
                        category: e.target.value as VehicleCategory,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs bg-white"
                  >
                    {VEHICLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Seats
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={newVehicle.seats}
                      onChange={(e) =>
                        setNewVehicle({ ...newVehicle, seats: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Bags
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newVehicle.luggageCount}
                      onChange={(e) =>
                        setNewVehicle({ ...newVehicle, luggageCount: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      From SAR
                    </label>
                    <input
                      type="number"
                      min={50}
                      value={newVehicle.startingFareSar}
                      onChange={(e) =>
                        setNewVehicle({
                          ...newVehicle,
                          startingFareSar: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={newVehicle.shortDescription}
                    onChange={(e) =>
                      setNewVehicle({ ...newVehicle, shortDescription: e.target.value })
                    }
                    placeholder="Comfortable family vehicle with rear AC..."
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 rounded-full transition cursor-pointer"
                >
                  Add Vehicle to Fleet
                </button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {vehicles.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F39A35]">
                      {v.category}
                    </span>
                    <h3 className="text-base font-extrabold text-[#064B3B]">{v.name}</h3>
                    <p className="text-xs text-gray-500">
                      {v.seats} Seats · {v.luggageCount} Suitcases · Multiplier {v.fareMultiplier}x
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-gray-500">Start SAR:</span>
                      <input
                        type="number"
                        value={v.startingFareSar}
                        onChange={(e) =>
                          updateVehicle(v.id, { startingFareSar: Number(e.target.value) || 0 })
                        }
                        className="w-20 rounded-lg border border-gray-200 py-1 px-2 text-xs font-bold text-[#064B3B] tabular-nums"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-gray-500">Seats:</span>
                      <input
                        type="number"
                        value={v.seats}
                        onChange={(e) =>
                          updateVehicle(v.id, { seats: Number(e.target.value) || 1 })
                        }
                        className="w-14 rounded-lg border border-gray-200 py-1 px-2 text-xs font-bold text-[#064B3B] tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteVehicle(v.id)}
                      aria-label={`Delete ${v.name}`}
                      className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ZIYARAT TOURS TAB */}
        {activeTab === 'ziyarat' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <form
                onSubmit={handleAddZiyarat}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-extrabold text-[#064B3B] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#F39A35]" />
                  <span>Add Ziyarat Package</span>
                </h2>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Region</label>
                  <select
                    value={newZiyarat.region}
                    onChange={(e) =>
                      setNewZiyarat({ ...newZiyarat, region: e.target.value as ZiyaratRegion })
                    }
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs bg-white"
                  >
                    <option value="Makkah">Makkah</option>
                    <option value="Madinah">Madinah</option>
                    <option value="Taif">Taif</option>
                    <option value="Badr">Badr</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Package Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newZiyarat.title}
                    onChange={(e) => setNewZiyarat({ ...newZiyarat, title: e.target.value })}
                    placeholder="e.g. Madinah Sunset Ziyarat"
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Duration</label>
                    <input
                      type="text"
                      value={newZiyarat.duration}
                      onChange={(e) => setNewZiyarat({ ...newZiyarat, duration: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Base SAR</label>
                    <input
                      type="number"
                      value={newZiyarat.baseFareSar}
                      onChange={(e) =>
                        setNewZiyarat({ ...newZiyarat, baseFareSar: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Stops (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newZiyarat.stopsText}
                    onChange={(e) => setNewZiyarat({ ...newZiyarat, stopsText: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 rounded-full transition cursor-pointer"
                >
                  Publish Ziyarat Package
                </button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {ziyaratPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F39A35]">
                      {pkg.region} · {pkg.duration}
                    </span>
                    <h3 className="text-base font-extrabold text-[#064B3B]">{pkg.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{pkg.stops.join(' · ')}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-gray-500">Base SAR:</span>
                      <input
                        type="number"
                        value={pkg.baseFareSar}
                        onChange={(e) =>
                          updateZiyaratPackage(pkg.id, {
                            baseFareSar: Number(e.target.value) || 0,
                          })
                        }
                        className="w-20 rounded-lg border border-gray-200 py-1 px-2 text-xs font-bold text-[#064B3B] tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteZiyaratPackage(pkg.id)}
                      aria-label={`Delete ${pkg.title}`}
                      className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQS & REVIEWS TAB */}
        {activeTab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-6">
              <form
                onSubmit={handleAddFaq}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-extrabold text-[#064B3B]">Add FAQ Question</h2>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={newFaq.category}
                    onChange={(e) =>
                      setNewFaq({ ...newFaq, category: e.target.value as FaqCategory })
                    }
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs bg-white"
                  >
                    <option value="Airport Transfers">Airport Transfers</option>
                    <option value="Ziyarat">Ziyarat</option>
                    <option value="Booking">Booking</option>
                    <option value="Payments">Payments</option>
                    <option value="Cancellations">Cancellations</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Question *</label>
                  <input
                    type="text"
                    required
                    value={newFaq.question}
                    onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                    placeholder="Enter question..."
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Answer *</label>
                  <textarea
                    rows={3}
                    required
                    value={newFaq.answer}
                    onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                    placeholder="Enter clear answer..."
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-2.5 rounded-full transition cursor-pointer"
                >
                  Add FAQ
                </button>
              </form>

              <form
                onSubmit={handleAddReview}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-extrabold text-[#064B3B]">
                  Add Customer Testimonial
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Guest Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newReview.name}
                      onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                      placeholder="e.g. Tariq Al-Mansoor"
                      className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Rating</label>
                    <select
                      value={newReview.rating}
                      onChange={(e) =>
                        setNewReview({ ...newReview, rating: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs bg-white"
                    >
                      <option value={5}>5 Stars</option>
                      <option value={4}>4 Stars</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Trip Tag</label>
                  <input
                    type="text"
                    value={newReview.tripTag}
                    onChange={(e) => setNewReview({ ...newReview, tripTag: e.target.value })}
                    placeholder="Jeddah Airport to Makkah Hotel"
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Review Quote *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={newReview.quote}
                    onChange={(e) => setNewReview({ ...newReview, quote: e.target.value })}
                    placeholder="Share guest feedback..."
                    className="w-full rounded-xl border border-gray-200 py-2 px-3 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs py-2.5 rounded-full transition cursor-pointer"
                >
                  Publish Review
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
                <h2 className="text-base font-extrabold text-[#064B3B]">
                  Customer Testimonials ({testimonials.length})
                </h2>
                {testimonials.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl bg-[#FAF8EF] border border-amber-100 flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#064B3B] flex items-center gap-1.5">
                        <span>{rev.name}</span>
                        <span className="inline-flex items-center text-[#F39A35]">
                          <Star className="w-3 h-3 fill-[#F39A35]" /> {rev.rating}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500">{rev.tripTag}</div>
                      <p className="text-[11px] text-gray-600 mt-1">{rev.quote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTestimonial(rev.id)}
                      aria-label={`Delete review by ${rev.name}`}
                      className="text-gray-400 hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-base font-extrabold text-[#064B3B]">
                Published FAQs ({faqs.length})
              </h2>
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F39A35]">
                      {faq.category}
                    </span>
                    <h3 className="text-sm font-bold text-[#064B3B]">{faq.question}</h3>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">{faq.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFaq(faq.id)}
                    aria-label="Delete FAQ"
                    className="p-1.5 text-gray-400 hover:text-red-600 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SITE SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#064B3B]">
                Contact, Currency &amp; Site Settings
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Update phone numbers, email, WhatsApp, office address, and SAR/USD rate across the entire website.
              </p>
            </div>

            {settingsSavedMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Settings updated across header, footer, and contact page.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Phone (Short)</label>
                <input
                  type="text"
                  value={siteSettings.phoneShort}
                  onChange={(e) =>
                    updateSiteSettings({
                      phoneShort: e.target.value,
                      phoneDisplay: e.target.value,
                      phoneHref: `tel:${e.target.value.replace(/\s+/g, '')}`,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={siteSettings.email}
                  onChange={(e) =>
                    updateSiteSettings({
                      email: e.target.value,
                      emailHref: `mailto:${e.target.value}`,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={siteSettings.whatsappDisplay}
                  onChange={(e) =>
                    updateSiteSettings({
                      whatsappDisplay: e.target.value,
                      whatsappHref: `https://wa.me/${e.target.value.replace(/\D/g, '')}`,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  SAR per 1 USD Exchange Rate
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={siteSettings.sarPerUsd}
                  onChange={(e) =>
                    updateSiteSettings({ sarPerUsd: Number(e.target.value) || 3.75 })
                  }
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3 tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Office Address Line</label>
                <input
                  type="text"
                  value={siteSettings.addressLine}
                  onChange={(e) => updateSiteSettings({ addressLine: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">City / Country</label>
                <input
                  type="text"
                  value={siteSettings.addressCity}
                  onChange={(e) => updateSiteSettings({ addressCity: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Support Hours</label>
                <input
                  type="text"
                  value={siteSettings.hours}
                  onChange={(e) => updateSiteSettings({ hours: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSettingsSavedMsg(true);
                setTimeout(() => setSettingsSavedMsg(false), 3000);
              }}
              className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs py-3 px-6 rounded-full shadow transition cursor-pointer"
            >
              Confirm Saved Settings
            </button>
          </div>
        )}

        {/* DATABASE & SECURITY TAB */}
        {activeTab === 'database' && (
          <div className="space-y-8">
            <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-[#064B3B]">
                <ShieldCheck className="w-5 h-5 text-[#F39A35]" />
                <h2 className="text-lg font-extrabold">
                  Server-Backed Storage &amp; Admin Security
                </h2>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                All bookings, customer inquiries, routes, fleet items, Ziyarat tours, FAQs, and testimonials are persisted server-side in <code className="bg-gray-100 px-1.5 py-0.5 rounded">data/store.json</code> and protected behind signed Bearer tokens on <code className="bg-gray-100 px-1.5 py-0.5 rounded">/api/admin/*</code>.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
                <div className="rounded-2xl bg-[#F4F8F5] border border-emerald-100 p-4 space-y-1">
                  <div className="font-bold text-[#064B3B]">Environment Secrets (Optional)</div>
                  <p className="text-gray-600">
                    Set <code className="bg-white px-1 rounded">ADMIN_EMAIL</code> and{' '}
                    <code className="bg-white px-1 rounded">ADMIN_PASSCODE</code> in Settings → Secrets to lock <code className="bg-white px-1 rounded">/admin</code> to environment credentials.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF8EF] border border-amber-100 p-4 space-y-1">
                  <div className="font-bold text-[#064B3B]">Public Storefront Isolation</div>
                  <p className="text-gray-600">
                    Public visitors never see signup/login prompts or <code className="bg-white px-1 rounded">/admin</code> links—orders and inquiries go straight to dispatch.
                  </p>
                </div>
              </div>
            </div>

            {/* Live Supabase Connection Card */}
            <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    <Database className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#064B3B] flex items-center gap-2">
                      <span>Supabase Cloud Integration</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Connected &amp; Live
                      </span>
                    </h2>
                    <p className="text-xs text-gray-500 font-mono">
                      https://gozondthvwxughvxskuu.supabase.co
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(SUPABASE_PERMISSIONS_FIX_SQL);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2500);
                    }}
                    className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Permission Fix SQL</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSql ? 'Copied!' : 'Copy Full Schema SQL'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-emerald-50/60 rounded-2xl border border-emerald-100 p-4 text-xs text-emerald-900 leading-relaxed">
                <p>
                  All customer bookings and contact messages are synchronized to your Supabase tables (<code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">bookings</code> and <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">contact_messages</code>). Both local state and cloud database stay in sync automatically.
                </p>
              </div>
            </div>

            {/* Supabase SQL Schema Blueprint */}
            <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#064B3B]">
                    Supabase PostgreSQL Schema Blueprint
                  </h2>
                  <p className="text-xs text-gray-500">
                    Optional SQL schema if you also mirror operations into Supabase PostgreSQL.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="bg-[#064B3B] hover:bg-[#032F27] text-white font-bold text-xs px-4 py-2 rounded-full inline-flex items-center gap-2 transition cursor-pointer self-start sm:self-auto"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL Schema'}</span>
                </button>
              </div>

              <pre className="bg-[#032F27] text-emerald-100 rounded-2xl p-4 text-[11px] overflow-x-auto leading-relaxed max-h-80">
                <code>{SUPABASE_SQL_SCHEMA}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
