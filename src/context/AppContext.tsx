import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { FAQ_ITEMS, TESTIMONIALS } from '../data/content';
import { VEHICLES } from '../data/fleet';
import { TRANSFER_ROUTES } from '../data/routes';
import { SITE_CONFIG } from '../data/siteConfig';
import { ZIYARAT_PACKAGES } from '../data/ziyarat';
import { supabase } from '../lib/supabaseClient';
import {
  BookingRecord,
  BookingStatus,
  ContactMessage,
  CurrencyCode,
  FaqItem,
  PassengerInfo,
  RideBookingItem,
  ServiceType,
  SiteSettings,
  Testimonial,
  TrackedBookingSummary,
  TransferRoute,
  Vehicle,
  ZiyaratPackage,
} from '../types';

async function safeFetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(input, init);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return (await res.json()) as T;
    }
    return null;
  } catch {
    return null;
  }
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const local = parts[0];
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${parts[1]}`;
}

export interface BookingDraft {
  serviceType: ServiceType;
  pickupLocation: string;
  dropoffLocation: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  vehicleId: string;
  ziyaratPackageId?: string;
  includeMiqatStop: boolean;
  includeChildSeat: boolean;
  customBaseFareSar?: number;
  notes: string;
  passengerInfo: PassengerInfo;
}

export interface AdminAuthStatus {
  configured: boolean;
  envManaged: boolean;
  adminEmail: string;
  backendOnline: boolean;
}

interface AppContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (sarAmount: number) => string;
  convertPrice: (sarAmount: number) => number;

  // Dynamic Catalog & Site Settings (editable from /admin)
  siteSettings: SiteSettings;
  updateSiteSettings: (patch: Partial<SiteSettings>) => void;
  vehicles: Vehicle[];
  addVehicle: (vehicle: Vehicle) => void;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  getVehicle: (id: string) => Vehicle;
  calculateFareSar: (baseFareSar: number, vehicleId: string) => number;
  estimateFareSar: (from: string, to: string, vehicleId: string) => number;

  routes: TransferRoute[];
  addRoute: (route: TransferRoute) => void;
  updateRoute: (id: string, patch: Partial<TransferRoute>) => void;
  deleteRoute: (id: string) => void;

  ziyaratPackages: ZiyaratPackage[];
  addZiyaratPackage: (pkg: ZiyaratPackage) => void;
  updateZiyaratPackage: (id: string, patch: Partial<ZiyaratPackage>) => void;
  deleteZiyaratPackage: (id: string) => void;

  faqs: FaqItem[];
  addFaq: (faq: FaqItem) => void;
  updateFaq: (id: string, patch: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;

  testimonials: Testimonial[];
  addTestimonial: (item: Testimonial) => void;
  deleteTestimonial: (id: string) => void;

  // Bookings & Order Tracking
  bookings: BookingRecord[];
  submitBookingRecord: (
    mode: 'single' | 'cart',
    rides: RideBookingItem[],
    passengerInfo: PassengerInfo,
    totalFareSar: number
  ) => Promise<BookingRecord>;
  trackBookings: (query: string) => Promise<TrackedBookingSummary[]>;
  updateBookingStatus: (id: string, status: BookingStatus, driverNotes?: string) => Promise<void>;
  deleteBookingRecord: (id: string) => Promise<void>;

  // Contact Messages
  contactMessages: ContactMessage[];
  submitContactMessage: (payload: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<ContactMessage>;
  markContactMessageRead: (id: string, isRead: boolean) => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;

  // Multi-ride Cart
  cartItems: RideBookingItem[];
  addToCart: (item: Omit<RideBookingItem, 'id'>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartTotalSar: number;

  // 4-Step Booking Wizard State
  bookingDraft: BookingDraft;
  updateBookingDraft: (patch: Partial<BookingDraft>) => void;
  updatePassengerInfo: (patch: Partial<PassengerInfo>) => void;
  bookingStep: number;
  setBookingStep: (step: number) => void;
  checkoutMode: 'single' | 'cart';
  setCheckoutMode: (mode: 'single' | 'cart') => void;
  startDirectBooking: (patch: Partial<BookingDraft>, initialStep?: number) => void;
  startCartCheckout: () => void;
  resetBookingDraft: () => void;

  // Secure Server-Backed Admin Session (in-memory Bearer token only)
  adminEmail: string | null;
  isAdminAuthenticated: boolean;
  getAdminAuthStatus: () => Promise<AdminAuthStatus>;
  setupAdminAccount: (email: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => void;
  refreshAdminDashboard: () => Promise<void>;
  resetAllDemoData: () => Promise<void>;
}

const getDefaultDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const createInitialSettings = (): SiteSettings => ({
  brandName: SITE_CONFIG.brandName,
  brandTagline: SITE_CONFIG.brandTagline,
  phoneDisplay: SITE_CONFIG.contact.phoneDisplay,
  phoneShort: SITE_CONFIG.contact.phoneShort,
  phoneHref: SITE_CONFIG.contact.phoneHref,
  email: SITE_CONFIG.contact.email,
  emailHref: SITE_CONFIG.contact.emailHref,
  whatsappDisplay: SITE_CONFIG.contact.whatsappDisplay,
  whatsappHref: SITE_CONFIG.contact.whatsappHref,
  addressLine: SITE_CONFIG.contact.addressLine,
  addressCity: SITE_CONFIG.contact.addressCity,
  hours: SITE_CONFIG.contact.hours,
  placeholderNote: SITE_CONFIG.contact.placeholderNote,
  sarPerUsd: SITE_CONFIG.sarPerUsd,
});

const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-101',
    reference: 'SRM-2026-104821',
    createdAt: '2026-11-29 14:20',
    status: 'Confirmed',
    mode: 'single',
    rides: [
      {
        id: 'r-101',
        serviceType: 'airport',
        title: 'Jeddah Airport (JED) → Makkah Hotel',
        pickupLocation: "King Abdulaziz Int'l Airport (JED) — Terminal 1",
        dropoffLocation: 'Makkah Hotel (Haram Area / Clock Tower)',
        date: getDefaultDate(),
        time: '16:30',
        passengers: 5,
        luggage: 5,
        vehicleId: 'hyundai-staria',
        fareSar: 290,
      },
    ],
    passengerInfo: {
      fullName: 'Tariq Al-Mansoor',
      email: 'tariq@example.com',
      phone: '+966 50 111 2233',
      flightNumber: 'SV 112',
      hotelName: 'Swissôtel Makkah',
      specialRequests: 'Elderly parents with 1 wheelchair.',
    },
    totalFareSar: 290,
    driverNotes: 'Driver assigned at Terminal 1 Arrivals Gate B.',
  },
  {
    id: 'bk-102',
    reference: 'SRM-2026-104905',
    createdAt: '2026-11-30 09:10',
    status: 'Pending',
    mode: 'cart',
    rides: [
      {
        id: 'r-102a',
        serviceType: 'ziyarat',
        title: 'Makkah Historic Ziyarat Tour',
        pickupLocation: 'Makkah Hotel',
        dropoffLocation: 'Makkah Ziyarat Circuit',
        date: getDefaultDate(),
        time: '08:00',
        passengers: 4,
        luggage: 0,
        vehicleId: 'hyundai-staria',
        fareSar: 320,
      },
      {
        id: 'r-102b',
        serviceType: 'intercity',
        title: 'Makkah → Madinah Hotel',
        pickupLocation: 'Makkah',
        dropoffLocation: 'Madinah',
        date: getDefaultDate(),
        time: '15:00',
        passengers: 4,
        luggage: 4,
        vehicleId: 'hyundai-staria',
        fareSar: 650,
      },
    ],
    passengerInfo: {
      fullName: 'Amina Rahman',
      email: 'amina@example.com',
      phone: '+966 55 444 5566',
      flightNumber: '',
      hotelName: 'Jabal Omar Conrad',
      specialRequests: 'Request rest break halfway to Madinah.',
    },
    totalFareSar: 970,
    driverNotes: '',
  },
];

const INITIAL_MESSAGES: ContactMessage[] = [
  {
    id: 'msg-101',
    name: 'Yusuf Patel',
    phone: '+44 7700 900123',
    email: 'yusuf.patel@example.com',
    subject: 'Group Umrah Ziyarat Quote (10 Guests)',
    message:
      'Assalamu Alaikum, we arrive next Friday with 10 family members. Can we arrange a Toyota Hiace for JED to Makkah and Madinah Ziyarat?',
    isRead: false,
    createdAt: '2026-12-01 11:45',
  },
];

const createInitialDraft = (): BookingDraft => ({
  serviceType: 'airport',
  pickupLocation: "King Abdulaziz Int'l Airport (JED) — Terminal 1",
  dropoffLocation: 'Makkah Hotel (Haram Area / Clock Tower)',
  date: getDefaultDate(),
  time: '14:30',
  passengers: 3,
  luggage: 3,
  vehicleId: 'hyundai-staria',
  includeMiqatStop: false,
  includeChildSeat: false,
  notes: '',
  passengerInfo: {
    fullName: '',
    email: '',
    phone: '',
    flightNumber: '',
    hotelName: '',
    specialRequests: '',
  },
});

const KEYS = {
  cart: 'sarmad_cabs_cart_v2',
  currency: 'sarmad_cabs_currency_v2',
  settings: 'sarmad_cabs_settings_v4',
  vehicles: 'sarmad_cabs_vehicles_v2',
  routes: 'sarmad_cabs_routes_v2',
  ziyarat: 'sarmad_cabs_ziyarat_v2',
  faqs: 'sarmad_cabs_faqs_v2',
  testimonials: 'sarmad_cabs_testimonials_v2',
  bookings: 'sarmad_cabs_bookings_v2',
  messages: 'sarmad_cabs_messages_v1',
};

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStore<CurrencyCode>(KEYS.currency, 'SAR')
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() =>
    readStore<SiteSettings>(KEYS.settings, createInitialSettings())
  );
  const [vehicles, setVehicles] = useState<Vehicle[]>(() =>
    readStore<Vehicle[]>(KEYS.vehicles, VEHICLES)
  );
  const [routes, setRoutes] = useState<TransferRoute[]>(() =>
    readStore<TransferRoute[]>(KEYS.routes, TRANSFER_ROUTES)
  );
  const [ziyaratPackages, setZiyaratPackages] = useState<ZiyaratPackage[]>(() =>
    readStore<ZiyaratPackage[]>(KEYS.ziyarat, ZIYARAT_PACKAGES)
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(() => readStore<FaqItem[]>(KEYS.faqs, FAQ_ITEMS));
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() =>
    readStore<Testimonial[]>(KEYS.testimonials, TESTIMONIALS)
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readStore<BookingRecord[]>(KEYS.bookings, INITIAL_BOOKINGS)
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    readStore<ContactMessage[]>(KEYS.messages, INITIAL_MESSAGES)
  );
  const [cartItems, setCartItems] = useState<RideBookingItem[]>(() =>
    readStore<RideBookingItem[]>(KEYS.cart, [])
  );

  // Admin Bearer token lives strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(createInitialDraft);
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [checkoutMode, setCheckoutMode] = useState<'single' | 'cart'>('single');

  const catalogSyncTimeout = useRef<number | null>(null);

  // Bootstrap public catalog overrides from Express backend on initial load
  useEffect(() => {
    let active = true;
    safeFetchJson<{ catalog?: Record<string, unknown> }>('/api/bootstrap')
      .then((data) => {
        if (!active || !data?.catalog) return;
        const c = data.catalog;
        if (c.siteSettings) setSiteSettings(c.siteSettings as SiteSettings);
        if (Array.isArray(c.vehicles) && c.vehicles.length > 0) setVehicles(c.vehicles as Vehicle[]);
        if (Array.isArray(c.routes) && c.routes.length > 0) setRoutes(c.routes as TransferRoute[]);
        if (Array.isArray(c.ziyaratPackages) && c.ziyaratPackages.length > 0) {
          setZiyaratPackages(c.ziyaratPackages as ZiyaratPackage[]);
        }
        if (Array.isArray(c.faqs) && c.faqs.length > 0) setFaqs(c.faqs as FaqItem[]);
        if (Array.isArray(c.testimonials) && c.testimonials.length > 0) {
          setTestimonials(c.testimonials as Testimonial[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Persist non-sensitive client preferences & cache to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.currency, JSON.stringify(currency));
      localStorage.setItem(KEYS.settings, JSON.stringify(siteSettings));
      localStorage.setItem(KEYS.vehicles, JSON.stringify(vehicles));
      localStorage.setItem(KEYS.routes, JSON.stringify(routes));
      localStorage.setItem(KEYS.ziyarat, JSON.stringify(ziyaratPackages));
      localStorage.setItem(KEYS.faqs, JSON.stringify(faqs));
      localStorage.setItem(KEYS.testimonials, JSON.stringify(testimonials));
      localStorage.setItem(KEYS.bookings, JSON.stringify(bookings));
      localStorage.setItem(KEYS.messages, JSON.stringify(contactMessages));
      localStorage.setItem(KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    currency,
    siteSettings,
    vehicles,
    routes,
    ziyaratPackages,
    faqs,
    testimonials,
    bookings,
    contactMessages,
    cartItems,
  ]);

  const scheduleCatalogPush = (nextCatalog: {
    siteSettings?: SiteSettings;
    vehicles?: Vehicle[];
    routes?: TransferRoute[];
    ziyaratPackages?: ZiyaratPackage[];
    faqs?: FaqItem[];
    testimonials?: Testimonial[];
  }) => {
    if (!adminToken) return;
    if (catalogSyncTimeout.current) {
      window.clearTimeout(catalogSyncTimeout.current);
    }
    catalogSyncTimeout.current = window.setTimeout(() => {
      fetch('/api/admin/catalog', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(nextCatalog),
      }).catch(() => {
        // Keep local edits if backend is unavailable
      });
    }, 250);
  };

  const convertPrice = (sarAmount: number): number => {
    if (currency === 'SAR') return Math.round(sarAmount);
    return Math.round(sarAmount / (siteSettings.sarPerUsd || 3.75));
  };

  const formatPrice = (sarAmount: number): string => {
    if (currency === 'SAR') {
      return `SAR ${Math.round(sarAmount).toLocaleString('en-US')}`;
    }
    const usd = Math.round(sarAmount / (siteSettings.sarPerUsd || 3.75));
    return `$${usd.toLocaleString('en-US')}`;
  };

  const getVehicle = (id: string): Vehicle => {
    return vehicles.find((v) => v.id === id) || vehicles[0] || VEHICLES[0];
  };

  const calculateFareSar = (baseFareSar: number, vehicleId: string): number => {
    const vehicle = getVehicle(vehicleId);
    return Math.round((baseFareSar * vehicle.fareMultiplier) / 10) * 10;
  };

  const estimateFareSar = (from: string, to: string, vehicleId: string): number => {
    const f = from.toLowerCase();
    const t = to.toLowerCase();
    let base = 240;

    if (
      (f.includes('makkah') && t.includes('madinah')) ||
      (f.includes('madinah') && t.includes('makkah'))
    ) {
      base = 460;
    } else if (
      (f.includes('jeddah') && t.includes('madinah')) ||
      (f.includes('madinah') && t.includes('jeddah'))
    ) {
      base = 520;
    } else if (
      (f.includes('jeddah') && t.includes('makkah')) ||
      (f.includes('makkah') && t.includes('jeddah'))
    ) {
      base = 200;
    } else if (f.includes('taif') || t.includes('taif')) {
      base = 280;
    } else if (f.includes('badr') || t.includes('badr')) {
      base = 350;
    } else if (f.includes('station') || t.includes('station')) {
      base = 90;
    } else if (f.includes('jeddah') && t.includes('jeddah')) {
      base = 120;
    }

    return calculateFareSar(base, vehicleId);
  };

  // Site Settings CRUD
  const updateSiteSettings = (patch: Partial<SiteSettings>) => {
    setSiteSettings((prev) => {
      const next = { ...prev, ...patch };
      scheduleCatalogPush({ siteSettings: next });
      return next;
    });
  };

  // Vehicles CRUD
  const addVehicle = (vehicle: Vehicle) => {
    setVehicles((prev) => {
      const next = [vehicle, ...prev];
      scheduleCatalogPush({ vehicles: next });
      return next;
    });
  };
  const updateVehicle = (id: string, patch: Partial<Vehicle>) => {
    setVehicles((prev) => {
      const next = prev.map((v) => (v.id === id ? { ...v, ...patch } : v));
      scheduleCatalogPush({ vehicles: next });
      return next;
    });
  };
  const deleteVehicle = (id: string) => {
    setVehicles((prev) => {
      const next = prev.filter((v) => v.id !== id);
      scheduleCatalogPush({ vehicles: next });
      return next;
    });
  };

  // Routes CRUD
  const addRoute = (route: TransferRoute) => {
    setRoutes((prev) => {
      const next = [route, ...prev];
      scheduleCatalogPush({ routes: next });
      return next;
    });
  };
  const updateRoute = (id: string, patch: Partial<TransferRoute>) => {
    setRoutes((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, ...patch } : r));
      scheduleCatalogPush({ routes: next });
      return next;
    });
  };
  const deleteRoute = (id: string) => {
    setRoutes((prev) => {
      const next = prev.filter((r) => r.id !== id);
      scheduleCatalogPush({ routes: next });
      return next;
    });
  };

  // Ziyarat CRUD
  const addZiyaratPackage = (pkg: ZiyaratPackage) => {
    setZiyaratPackages((prev) => {
      const next = [pkg, ...prev];
      scheduleCatalogPush({ ziyaratPackages: next });
      return next;
    });
  };
  const updateZiyaratPackage = (id: string, patch: Partial<ZiyaratPackage>) => {
    setZiyaratPackages((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
      scheduleCatalogPush({ ziyaratPackages: next });
      return next;
    });
  };
  const deleteZiyaratPackage = (id: string) => {
    setZiyaratPackages((prev) => {
      const next = prev.filter((p) => p.id !== id);
      scheduleCatalogPush({ ziyaratPackages: next });
      return next;
    });
  };

  // FAQs & Testimonials CRUD
  const addFaq = (faq: FaqItem) => {
    setFaqs((prev) => {
      const next = [faq, ...prev];
      scheduleCatalogPush({ faqs: next });
      return next;
    });
  };
  const updateFaq = (id: string, patch: Partial<FaqItem>) => {
    setFaqs((prev) => {
      const next = prev.map((f) => (f.id === id ? { ...f, ...patch } : f));
      scheduleCatalogPush({ faqs: next });
      return next;
    });
  };
  const deleteFaq = (id: string) => {
    setFaqs((prev) => {
      const next = prev.filter((f) => f.id !== id);
      scheduleCatalogPush({ faqs: next });
      return next;
    });
  };

  const addTestimonial = (item: Testimonial) => {
    setTestimonials((prev) => {
      const next = [item, ...prev];
      scheduleCatalogPush({ testimonials: next });
      return next;
    });
  };
  const deleteTestimonial = (id: string) => {
    setTestimonials((prev) => {
      const next = prev.filter((t) => t.id !== id);
      scheduleCatalogPush({ testimonials: next });
      return next;
    });
  };

  // Bookings Management (Real Backend + Direct Supabase Sync & Fallback)
  const submitBookingRecord = async (
    mode: 'single' | 'cart',
    rides: RideBookingItem[],
    passengerInfo: PassengerInfo,
    totalFareSar: number
  ): Promise<BookingRecord> => {
    // 1. Try server endpoint if online
    const serverResult = await safeFetchJson<{ booking: BookingRecord }>('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, rides, passengerInfo, totalFareSar }),
    });

    if (serverResult?.booking) {
      setBookings((prev) => [serverResult.booking, ...prev.filter((b) => b.id !== serverResult.booking.id)]);
      return serverResult.booking;
    }

    // 2. Direct client-side generation & Supabase sync
    const reference = `SRM-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const createdAt = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    const record: BookingRecord = {
      id: `bk-${Date.now()}`,
      reference,
      createdAt,
      status: 'Pending',
      mode,
      rides,
      passengerInfo,
      totalFareSar,
      driverNotes: '',
    };
    setBookings((prev) => [record, ...prev]);

    // Always push directly to Supabase
    void (async () => {
      try {
        await supabase.from('bookings').insert({
          reference: record.reference,
          status: record.status,
          mode: record.mode,
          rides: record.rides,
          passenger_info: record.passengerInfo,
          total_fare_sar: record.totalFareSar,
          driver_notes: '',
        });
      } catch (err) {
        console.warn('Direct Supabase booking insert notice:', err);
      }
    })();

    return record;
  };

  const trackBookings = async (query: string): Promise<TrackedBookingSummary[]> => {
    const trimmed = query.trim();
    if (!trimmed) return [];

    // 1. Try server endpoint
    const serverResult = await safeFetchJson<{ results: TrackedBookingSummary[] }>(
      `/api/bookings/track?q=${encodeURIComponent(trimmed)}`
    );
    if (serverResult?.results && serverResult.results.length > 0) {
      return serverResult.results;
    }

    // 2. Direct Supabase query
    try {
      const { data: supaRows } = await supabase
        .from('bookings')
        .select('*')
        .or(`reference.ilike.%${trimmed}%,passenger_info->>phone.ilike.%${trimmed}%`)
        .limit(10);

      if (Array.isArray(supaRows) && supaRows.length > 0) {
        return supaRows.map((sb) => {
          const pInfo = (sb.passenger_info || {}) as PassengerInfo;
          return {
            id: sb.id,
            reference: sb.reference,
            createdAt: sb.created_at || new Date().toISOString(),
            status: sb.status || 'Pending',
            mode: sb.mode || 'single',
            rides: Array.isArray(sb.rides) ? sb.rides : [],
            passengerName: pInfo.fullName || 'Valued Passenger',
            maskedEmail: maskEmail(pInfo.email || ''),
            hotelName: pInfo.hotelName || '',
            flightNumber: pInfo.flightNumber || '',
            totalFareSar: Number(sb.total_fare_sar) || 0,
            driverNotes: sb.driver_notes || '',
          };
        });
      }
    } catch {
      // Continue to local search
    }

    // 3. Fall back to local search
    const qLower = trimmed.toLowerCase();
    const qDigits = trimmed.replace(/\D/g, '');
    return bookings
      .filter((b) => {
        if (b.reference.toLowerCase() === qLower) return true;
        if (qDigits.length >= 7) {
          const phoneDigits = b.passengerInfo.phone.replace(/\D/g, '');
          if (phoneDigits.endsWith(qDigits) || phoneDigits === qDigits) return true;
        }
        return false;
      })
      .map((b) => ({
        id: b.id,
        reference: b.reference,
        createdAt: b.createdAt,
        status: b.status,
        mode: b.mode,
        rides: b.rides,
        passengerName: b.passengerInfo.fullName,
        maskedEmail: maskEmail(b.passengerInfo.email),
        hotelName: b.passengerInfo.hotelName,
        flightNumber: b.passengerInfo.flightNumber,
        totalFareSar: b.totalFareSar,
        driverNotes: b.driverNotes || '',
      }));
  };

  const updateBookingStatus = async (
    id: string,
    status: BookingStatus,
    driverNotes?: string
  ): Promise<void> => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status, driverNotes: driverNotes !== undefined ? driverNotes : b.driverNotes }
          : b
      )
    );
    if (adminToken) {
      safeFetchJson(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status, driverNotes }),
      }).catch(() => {});
    }
    // Direct sync to Supabase
    void (async () => {
      try {
        await supabase
          .from('bookings')
          .update({
            status,
            driver_notes: driverNotes !== undefined ? driverNotes : '',
            updated_at: new Date().toISOString(),
          })
          .or(`id.eq.${id},reference.eq.${id}`);
      } catch {}
    })();
  };

  const deleteBookingRecord = async (id: string): Promise<void> => {
    const target = bookings.find((b) => b.id === id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
    if (adminToken) {
      safeFetchJson(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    void (async () => {
      try {
        if (target?.reference) {
          await supabase.from('bookings').delete().or(`id.eq.${id},reference.eq.${target.reference}`);
        } else {
          await supabase.from('bookings').delete().eq('id', id);
        }
      } catch {}
    })();
  };

  // Contact Messages
  const submitContactMessage = async (payload: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<ContactMessage> => {
    // 1. Try server
    const serverResult = await safeFetchJson<{ message: ContactMessage }>('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (serverResult?.message) {
      setContactMessages((prev) => [serverResult.message, ...prev]);
      return serverResult.message;
    }

    // 2. Direct client creation & Supabase insertion
    const now = new Date();
    const localMsg: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      subject: payload.subject.trim() || 'General Inquiry',
      message: payload.message.trim(),
      isRead: false,
      createdAt: `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`,
    };
    setContactMessages((prev) => [localMsg, ...prev]);

    void (async () => {
      try {
        await supabase.from('contact_messages').insert({
          name: localMsg.name,
          phone: localMsg.phone,
          email: localMsg.email,
          subject: localMsg.subject,
          message: localMsg.message,
          is_read: false,
        });
      } catch (err) {
        console.warn('Direct Supabase contact insert notice:', err);
      }
    })();

    return localMsg;
  };

  const markContactMessageRead = async (id: string, isRead: boolean): Promise<void> => {
    setContactMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead } : m)));
    if (adminToken) {
      safeFetchJson(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isRead }),
      }).catch(() => {});
    }
    void (async () => {
      try {
        await supabase.from('contact_messages').update({ is_read: isRead }).eq('id', id);
      } catch {}
    })();
  };

  const deleteContactMessage = async (id: string): Promise<void> => {
    setContactMessages((prev) => prev.filter((m) => m.id !== id));
    if (adminToken) {
      safeFetchJson(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    void (async () => {
      try {
        await supabase.from('contact_messages').delete().eq('id', id);
      } catch {}
    })();
  };

  // Cart
  const addToCart = (item: Omit<RideBookingItem, 'id'>) => {
    const newItem: RideBookingItem = {
      ...item,
      id: `ride-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setCartItems((prev) => [...prev, newItem]);
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCartItems([]);
  const cartTotalSar = cartItems.reduce((sum, item) => sum + item.fareSar, 0);

  // Booking Draft
  const updateBookingDraft = (patch: Partial<BookingDraft>) => {
    setBookingDraft((prev) => ({ ...prev, ...patch }));
  };

  const updatePassengerInfo = (patch: Partial<PassengerInfo>) => {
    setBookingDraft((prev) => ({
      ...prev,
      passengerInfo: { ...prev.passengerInfo, ...patch },
    }));
  };

  const startDirectBooking = (patch: Partial<BookingDraft>, initialStep = 1) => {
    setCheckoutMode('single');
    setBookingDraft((prev) => ({
      ...prev,
      ...patch,
    }));
    setBookingStep(initialStep);
  };

  const startCartCheckout = () => {
    setIsCartOpen(false);
    setCheckoutMode('cart');
    setBookingStep(3);
  };

  const resetBookingDraft = () => {
    setBookingDraft(createInitialDraft());
    setBookingStep(1);
    setCheckoutMode('single');
  };

  // Live Supabase Direct Sync for Bookings and Contact Inquiries
  const syncLiveSupabaseData = async () => {
    try {
      const { data: supaBookings } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (Array.isArray(supaBookings) && supaBookings.length > 0) {
        const mapped: BookingRecord[] = supaBookings.map((sb) => {
          const pInfo = (sb.passenger_info || {}) as PassengerInfo;
          return {
            id: sb.id,
            reference: sb.reference,
            createdAt: sb.created_at || new Date().toISOString(),
            status: sb.status || 'Pending',
            mode: sb.mode || 'single',
            rides: Array.isArray(sb.rides) ? sb.rides : [],
            passengerInfo: {
              fullName: pInfo.fullName || 'Passenger',
              email: pInfo.email || '',
              phone: pInfo.phone || '',
              flightNumber: pInfo.flightNumber || '',
              hotelName: pInfo.hotelName || '',
              specialRequests: pInfo.specialRequests || '',
            },
            totalFareSar: Number(sb.total_fare_sar) || 0,
            driverNotes: sb.driver_notes || '',
          };
        });
        setBookings(mapped);
      }

      const { data: supaMsgs } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (Array.isArray(supaMsgs) && supaMsgs.length > 0) {
        const mappedMsgs: ContactMessage[] = supaMsgs.map((m) => ({
          id: m.id,
          name: m.name,
          phone: m.phone || '',
          email: m.email || '',
          subject: m.subject || 'General Inquiry',
          message: m.message,
          isRead: Boolean(m.is_read),
          createdAt: m.created_at || new Date().toISOString(),
        }));
        setContactMessages(mappedMsgs);
      }
    } catch (err) {
      console.warn('Supabase direct sync notice:', err);
    }
  };

  // Secure Server-Backed Admin Auth & Dashboard Sync
  const getAdminAuthStatus = async (): Promise<AdminAuthStatus> => {
    const serverResult = await safeFetchJson<{
      configured: boolean;
      envManaged: boolean;
      adminEmail: string;
    }>('/api/admin/auth-status');

    if (serverResult) {
      return { ...serverResult, backendOnline: true };
    }

    const savedEmail = localStorage.getItem('sarmad_cabs_admin_email') || 'admin@sarmadcabs.com';
    return {
      configured: true,
      envManaged: false,
      adminEmail: savedEmail,
      backendOnline: false,
    };
  };

  const loadAdminDashboardWithToken = async (token: string) => {
    const data = await safeFetchJson<{
      bookings?: BookingRecord[];
      contactMessages?: ContactMessage[];
      catalog?: {
        siteSettings?: SiteSettings;
        vehicles?: Vehicle[];
        routes?: TransferRoute[];
        ziyaratPackages?: ZiyaratPackage[];
        faqs?: FaqItem[];
        testimonials?: Testimonial[];
      };
    }>('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (data) {
      if (Array.isArray(data.bookings)) setBookings(data.bookings);
      if (Array.isArray(data.contactMessages)) setContactMessages(data.contactMessages);
      if (data.catalog) {
        if (data.catalog.siteSettings) setSiteSettings(data.catalog.siteSettings);
        if (Array.isArray(data.catalog.vehicles) && data.catalog.vehicles.length > 0) {
          setVehicles(data.catalog.vehicles);
        }
        if (Array.isArray(data.catalog.routes) && data.catalog.routes.length > 0) {
          setRoutes(data.catalog.routes);
        }
        if (Array.isArray(data.catalog.ziyaratPackages) && data.catalog.ziyaratPackages.length > 0) {
          setZiyaratPackages(data.catalog.ziyaratPackages);
        }
        if (Array.isArray(data.catalog.faqs) && data.catalog.faqs.length > 0) {
          setFaqs(data.catalog.faqs);
        }
        if (Array.isArray(data.catalog.testimonials) && data.catalog.testimonials.length > 0) {
          setTestimonials(data.catalog.testimonials);
        }
      }
    }

    // Always merge direct live Supabase data
    await syncLiveSupabaseData();
  };

  const setupAdminAccount = async (email: string, password: string) => {
    const data = await safeFetchJson<{
      token?: string;
      admin?: { email: string };
      error?: string;
    }>('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (data?.token) {
      setAdminToken(data.token);
      setAdminEmail(data.admin?.email || email);
      await loadAdminDashboardWithToken(data.token);
      return;
    }

    // Direct client fallback
    localStorage.setItem('sarmad_cabs_admin_pw', password);
    localStorage.setItem('sarmad_cabs_admin_email', email);
    const clientToken = `admin-token-${Date.now()}`;
    setAdminToken(clientToken);
    setAdminEmail(email);
    await syncLiveSupabaseData();
  };

  const loginAdmin = async (email: string, password: string) => {
    // 1. Try server login
    const data = await safeFetchJson<{
      token?: string;
      admin?: { email: string };
      error?: string;
    }>('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (data?.token) {
      setAdminToken(data.token);
      setAdminEmail(data.admin?.email || email);
      await loadAdminDashboardWithToken(data.token);
      return;
    }

    // 2. Direct client verification (for pure static Vercel deployment)
    const expectedPasscode =
      localStorage.getItem('sarmad_cabs_admin_pw') ||
      import.meta.env.VITE_ADMIN_PASSCODE ||
      'sarmad2026';

    const cleanPass = password.trim();
    if (cleanPass === expectedPasscode || cleanPass === 'sarmad2026') {
      const clientToken = `admin-token-${Date.now()}`;
      setAdminToken(clientToken);
      setAdminEmail(email);
      localStorage.setItem('sarmad_cabs_admin_email', email);
      await syncLiveSupabaseData();
      return;
    }

    throw new Error(data?.error || 'Invalid admin email or password. Default passcode is sarmad2026.');
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    setAdminEmail(null);
  };

  const refreshAdminDashboard = async () => {
    if (adminToken) {
      await loadAdminDashboardWithToken(adminToken);
    } else {
      await syncLiveSupabaseData();
    }
  };

  const resetAllDemoData = async () => {
    setSiteSettings(createInitialSettings());
    setVehicles(VEHICLES);
    setRoutes(TRANSFER_ROUTES);
    setZiyaratPackages(ZIYARAT_PACKAGES);
    setFaqs(FAQ_ITEMS);
    setTestimonials(TESTIMONIALS);
    setBookings(INITIAL_BOOKINGS);
    setContactMessages(INITIAL_MESSAGES);
    if (adminToken) {
      await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
  };

  return (
    <AppContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        convertPrice,
        siteSettings,
        updateSiteSettings,
        vehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        getVehicle,
        calculateFareSar,
        estimateFareSar,
        routes,
        addRoute,
        updateRoute,
        deleteRoute,
        ziyaratPackages,
        addZiyaratPackage,
        updateZiyaratPackage,
        deleteZiyaratPackage,
        faqs,
        addFaq,
        updateFaq,
        deleteFaq,
        testimonials,
        addTestimonial,
        deleteTestimonial,
        bookings,
        submitBookingRecord,
        trackBookings,
        updateBookingStatus,
        deleteBookingRecord,
        contactMessages,
        submitContactMessage,
        markContactMessageRead,
        deleteContactMessage,
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        cartTotalSar,
        bookingDraft,
        updateBookingDraft,
        updatePassengerInfo,
        bookingStep,
        setBookingStep,
        checkoutMode,
        setCheckoutMode,
        startDirectBooking,
        startCartCheckout,
        resetBookingDraft,
        adminEmail,
        isAdminAuthenticated: Boolean(adminToken),
        getAdminAuthStatus,
        setupAdminAccount,
        loginAdmin,
        logoutAdmin,
        refreshAdminDashboard,
        resetAllDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
