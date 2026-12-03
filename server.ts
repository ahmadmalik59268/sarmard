import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gozondthvwxughvxskuu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_6TSCX_ZphW5J_d0ZvE33zQ_7Hlg0uPF';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Driver Assigned'
  | 'Completed'
  | 'Cancelled';

interface PassengerInfo {
  fullName: string;
  email: string;
  phone: string;
  flightNumber: string;
  hotelName: string;
  specialRequests: string;
}

interface RideBookingItem {
  id: string;
  serviceType: 'airport' | 'intercity' | 'ziyarat' | 'custom';
  title: string;
  pickupLocation: string;
  dropoffLocation: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  vehicleId: string;
  ziyaratPackageId?: string;
  includeMiqatStop?: boolean;
  includeChildSeat?: boolean;
  fareSar: number;
  notes?: string;
}

interface BookingRecord {
  id: string;
  reference: string;
  createdAt: string;
  status: BookingStatus;
  mode: 'single' | 'cart';
  rides: RideBookingItem[];
  passengerInfo: PassengerInfo;
  totalFareSar: number;
  driverNotes?: string;
}

interface ContactMessageRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface AdminAuthRecord {
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface CatalogOverrides {
  siteSettings?: Record<string, unknown>;
  vehicles?: unknown[];
  routes?: unknown[];
  ziyaratPackages?: unknown[];
  faqs?: unknown[];
  testimonials?: unknown[];
}

interface StoreData {
  bookings: BookingRecord[];
  contactMessages: ContactMessageRecord[];
  catalog: CatalogOverrides;
  adminAuth: AdminAuthRecord | null;
}

const VALID_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Driver Assigned',
  'Completed',
  'Cancelled',
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const getTomorrowDate = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const createInitialBookings = (): BookingRecord[] => [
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
        date: getTomorrowDate(),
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
        date: getTomorrowDate(),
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
        date: getTomorrowDate(),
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

const createInitialMessages = (): ContactMessageRecord[] => [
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

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore(): StoreData {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      bookings: createInitialBookings(),
      contactMessages: createInitialMessages(),
      catalog: {},
      adminAuth: null,
    };
    saveStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : createInitialBookings(),
      contactMessages: Array.isArray(parsed.contactMessages)
        ? parsed.contactMessages
        : createInitialMessages(),
      catalog: parsed.catalog && typeof parsed.catalog === 'object' ? parsed.catalog : {},
      adminAuth: parsed.adminAuth || null,
    };
  } catch {
    const fallback: StoreData = {
      bookings: createInitialBookings(),
      contactMessages: createInitialMessages(),
      catalog: {},
      adminAuth: null,
    };
    return fallback;
  }
}

function saveStore(data: StoreData): void {
  ensureDataDir();
  const tempPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp.json`);
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualHexOrUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 24,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): { email: string; role: 'admin' } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  if (!safeEqualHexOrUtf8(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      email?: string;
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin' || !decoded.email || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return { email: decoded.email, role: 'admin' };
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  adminUser?: { email: string; role: 'admin' };
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = token ? verifyAdminToken(token) : null;
  if (!verified) {
    res.status(401).json({ error: 'Unauthorized. Valid admin Bearer token required.' });
    return;
  }
  req.adminUser = verified;
  next();
}

function sanitizeString(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const local = parts[0];
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${parts[1]}`;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health Check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public Bootstrap (Catalog & Settings overrides)
  app.get('/api/bootstrap', (_req: Request, res: Response) => {
    const store = loadStore();
    res.json({ catalog: store.catalog });
  });

  // Public Booking Creation
  app.post('/api/bookings', (req: Request, res: Response) => {
    const body = req.body as {
      mode?: unknown;
      rides?: unknown;
      passengerInfo?: unknown;
      totalFareSar?: unknown;
    };

    const mode = body.mode === 'cart' ? 'cart' : 'single';
    if (!Array.isArray(body.rides) || body.rides.length === 0) {
      res.status(400).json({ error: 'At least one ride is required.' });
      return;
    }

    const pInfoRaw = (body.passengerInfo || {}) as Record<string, unknown>;
    const fullName = sanitizeString(pInfoRaw.fullName, 120);
    const email = sanitizeString(pInfoRaw.email, 160);
    const phone = sanitizeString(pInfoRaw.phone, 50);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Lead passenger full name is required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Valid phone or WhatsApp number is required.' });
      return;
    }

    const sanitizedRides: RideBookingItem[] = body.rides.slice(0, 20).map((r, idx) => {
      const item = (r || {}) as Record<string, unknown>;
      const serviceRaw = sanitizeString(item.serviceType, 20);
      const serviceType = (
        ['airport', 'intercity', 'ziyarat', 'custom'].includes(serviceRaw) ? serviceRaw : 'custom'
      ) as RideBookingItem['serviceType'];

      return {
        id: sanitizeString(item.id, 64) || `ride-${Date.now()}-${idx}`,
        serviceType,
        title: sanitizeString(item.title, 180) || 'Private Transfer',
        pickupLocation: sanitizeString(item.pickupLocation, 200) || 'Pickup Location',
        dropoffLocation: sanitizeString(item.dropoffLocation, 200) || 'Drop-off Location',
        date: sanitizeString(item.date, 30) || getTomorrowDate(),
        time: sanitizeString(item.time, 20) || '12:00',
        passengers: Math.max(1, Math.min(50, Number(item.passengers) || 1)),
        luggage: Math.max(0, Math.min(60, Number(item.luggage) || 0)),
        vehicleId: sanitizeString(item.vehicleId, 80) || 'hyundai-staria',
        ziyaratPackageId: sanitizeString(item.ziyaratPackageId, 80) || undefined,
        includeMiqatStop: Boolean(item.includeMiqatStop),
        includeChildSeat: Boolean(item.includeChildSeat),
        fareSar: Math.max(0, Math.round(Number(item.fareSar) || 0)),
        notes: sanitizeString(item.notes, 500) || undefined,
      };
    });

    const computedTotal = sanitizedRides.reduce((sum, r) => sum + r.fareSar, 0);
    const totalFareSar =
      Number(body.totalFareSar) > 0 ? Math.round(Number(body.totalFareSar)) : computedTotal;

    const now = new Date();
    const record: BookingRecord = {
      id: `bk-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      reference: `SRM-${now.getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`,
      status: 'Pending',
      mode,
      rides: sanitizedRides,
      passengerInfo: {
        fullName,
        email,
        phone,
        flightNumber: sanitizeString(pInfoRaw.flightNumber, 40),
        hotelName: sanitizeString(pInfoRaw.hotelName, 160),
        specialRequests: sanitizeString(pInfoRaw.specialRequests, 600),
      },
      totalFareSar,
      driverNotes: '',
    };

    const store = loadStore();
    store.bookings.unshift(record);
    saveStore(store);

    // Sync to Supabase in background
    void (async () => {
      try {
        const { error } = await supabase.from('bookings').insert({
          reference: record.reference,
          status: record.status,
          mode: record.mode,
          rides: record.rides,
          passenger_info: record.passengerInfo,
          total_fare_sar: record.totalFareSar,
          driver_notes: record.driverNotes || '',
        });
        if (error) {
          console.warn('[Supabase Sync Notice] bookings insert:', error.message);
        } else {
          console.log('[Supabase Sync] Booking successfully synced:', record.reference);
        }
      } catch (err: unknown) {
        console.warn('[Supabase Sync Exception] bookings insert:', err);
      }
    })();

    res.status(201).json({ booking: record });
  });

  // Public Order / Booking Lookup by Reference or Phone
  app.get('/api/bookings/track', async (req: Request, res: Response) => {
    const q = sanitizeString(req.query.q, 80);
    if (!q || q.length < 4) {
      res.status(400).json({ error: 'Enter a booking reference (e.g. SRM-2026-104821) or phone number.' });
      return;
    }

    const store = loadStore();
    const qLower = q.toLowerCase();
    const qDigits = q.replace(/\D/g, '');

    // Check Supabase for real-time order tracking
    try {
      const { data: supaBookings } = await supabase
        .from('bookings')
        .select('*')
        .or(`reference.ilike.%${q}%,passenger_info->>phone.ilike.%${q}%`)
        .limit(10);

      if (Array.isArray(supaBookings) && supaBookings.length > 0) {
        for (const sb of supaBookings) {
          if (!store.bookings.some((b) => b.reference === sb.reference)) {
            const pInfo = (sb.passenger_info || {}) as PassengerInfo;
            store.bookings.unshift({
              id: sb.id,
              reference: sb.reference,
              createdAt: sb.created_at || new Date().toISOString(),
              status: sb.status || 'Pending',
              mode: sb.mode || 'single',
              rides: Array.isArray(sb.rides) ? sb.rides : [],
              passengerInfo: {
                fullName: pInfo.fullName || 'Valued Passenger',
                email: pInfo.email || '',
                phone: pInfo.phone || '',
                flightNumber: pInfo.flightNumber || '',
                hotelName: pInfo.hotelName || '',
                specialRequests: pInfo.specialRequests || '',
              },
              totalFareSar: Number(sb.total_fare_sar) || 0,
              driverNotes: sb.driver_notes || '',
            });
          }
        }
        saveStore(store);
      }
    } catch {
      // Continue with local store matches
    }

    const matches = store.bookings.filter((b) => {
      if (b.reference.toLowerCase() === qLower) return true;
      if (qDigits.length >= 7) {
        const phoneDigits = b.passengerInfo.phone.replace(/\D/g, '');
        if (phoneDigits.endsWith(qDigits) || phoneDigits === qDigits) return true;
      }
      return false;
    });

    const safeResults = matches.map((b) => ({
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

    res.json({ results: safeResults });
  });

  // Public Contact Form Submission
  app.post('/api/contact', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeString(body.name, 120);
    const phone = sanitizeString(body.phone, 50);
    const email = sanitizeString(body.email, 160);
    const subject = sanitizeString(body.subject, 180) || 'General Inquiry';
    const message = sanitizeString(body.message, 2000);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Please enter your message.' });
      return;
    }

    const now = new Date();
    const entry: ContactMessageRecord = {
      id: `msg-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name,
      phone,
      email,
      subject,
      message,
      isRead: false,
      createdAt: `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`,
    };

    const store = loadStore();
    store.contactMessages.unshift(entry);
    saveStore(store);

    // Sync to Supabase in background
    void (async () => {
      try {
        const { error } = await supabase.from('contact_messages').insert({
          name: entry.name,
          phone: entry.phone,
          email: entry.email,
          subject: entry.subject,
          message: entry.message,
          is_read: entry.isRead,
        });
        if (error) {
          console.warn('[Supabase Sync Notice] contact_messages insert:', error.message);
        } else {
          console.log('[Supabase Sync] Contact message successfully synced');
        }
      } catch (err: unknown) {
        console.warn('[Supabase Sync Exception] contact_messages insert:', err);
      }
    })();

    res.status(201).json({ message: entry });
  });

  // Supabase Live Status Endpoint
  app.get('/api/supabase/status', async (_req: Request, res: Response) => {
    try {
      const start = Date.now();
      const { error: bErr } = await supabase.from('bookings').select('id').limit(1);
      const latencyMs = Date.now() - start;

      let status = 'connected';
      let permissionNotice = false;
      let message = 'Connected to Supabase PostgreSQL database.';

      if (bErr) {
        if (bErr.code === '42501') {
          permissionNotice = true;
          status = 'permission_needed';
          message = 'Tables exist in Supabase, but PostgreSQL GRANT query is needed in Supabase SQL editor for public role access.';
        } else {
          status = 'notice';
          message = bErr.message;
        }
      }

      res.json({
        url: SUPABASE_URL,
        status,
        latencyMs,
        permissionNotice,
        message,
      });
    } catch (err) {
      res.status(500).json({
        url: SUPABASE_URL,
        status: 'error',
        message: err instanceof Error ? err.message : 'Unknown connection error',
      });
    }
  });

  // Admin Auth Status
  app.get('/api/admin/auth-status', (_req: Request, res: Response) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || 'admin@sarmadcabs.com').trim().toLowerCase();
    const store = loadStore();

    const envManaged = envPasscode.length > 0;
    const configured = envManaged || Boolean(store.adminAuth);
    const adminEmail = envManaged ? envEmail : store.adminAuth?.email || envEmail;

    res.json({ configured, envManaged, adminEmail });
  });

  // First-Run Admin Claim / Setup (only allowed once if env passcode is unset and no adminAuth saved)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({ error: 'Admin password is managed by server environment configuration.' });
      return;
    }

    const store = loadStore();
    if (store.adminAuth) {
      res.status(409).json({ error: 'Admin account has already been configured. Please sign in.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const email = sanitizeString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Choose an admin password with at least 6 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    store.adminAuth = {
      email,
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = createAdminToken(email);
    res.status(201).json({ token, admin: { email, role: 'admin' } });
  });

  // Admin Login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const email = sanitizeString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

    if (envPasscode.length > 0) {
      const emailOk = !envEmail || email === envEmail;
      const passOk = safeEqualHexOrUtf8(password, envPasscode);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid admin email or passcode.' });
        return;
      }
      const token = createAdminToken(email || envEmail || 'admin@sarmadcabs.com');
      res.json({ token, admin: { email: email || envEmail || 'admin@sarmadcabs.com', role: 'admin' } });
      return;
    }

    const store = loadStore();
    if (!store.adminAuth) {
      res.status(409).json({ error: 'Admin account not configured yet. Complete initial setup first.' });
      return;
    }

    const emailMatches = email === store.adminAuth.email.toLowerCase();
    const computedHash = hashPassword(password, store.adminAuth.salt);
    const passMatches = safeEqualHexOrUtf8(computedHash, store.adminAuth.passwordHash);

    if (!emailMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const token = createAdminToken(store.adminAuth.email);
    res.json({ token, admin: { email: store.adminAuth.email, role: 'admin' } });
  });

  // Protected Admin Routes
  app.get('/api/admin/dashboard', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const store = loadStore();
    res.json({
      bookings: store.bookings,
      contactMessages: store.contactMessages,
      catalog: store.catalog,
    });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const body = req.body as Record<string, unknown>;
    const store = loadStore();
    const target = store.bookings.find((b) => b.id === id);

    if (!target) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (typeof body.status === 'string') {
      if (!VALID_STATUSES.includes(body.status as BookingStatus)) {
        res.status(400).json({ error: 'Invalid booking status.' });
        return;
      }
      target.status = body.status as BookingStatus;
    }

    if (body.driverNotes !== undefined) {
      target.driverNotes = sanitizeString(body.driverNotes, 600);
    }

    saveStore(store);

    // Sync booking status/notes update to Supabase
    void (async () => {
      try {
        await supabase
          .from('bookings')
          .update({
            status: target.status,
            driver_notes: target.driverNotes || '',
            updated_at: new Date().toISOString(),
          })
          .eq('reference', target.reference);
      } catch {}
    })();

    res.json({ booking: target });
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const store = loadStore();
    const target = store.bookings.find((b) => b.id === id);
    const before = store.bookings.length;
    store.bookings = store.bookings.filter((b) => b.id !== id);
    if (store.bookings.length === before) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    saveStore(store);

    if (target?.reference) {
      void (async () => {
        try {
          await supabase.from('bookings').delete().eq('reference', target.reference);
        } catch {}
      })();
    }

    res.json({ ok: true });
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const body = req.body as Record<string, unknown>;
    const store = loadStore();
    const msg = store.contactMessages.find((m) => m.id === id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    if (typeof body.isRead === 'boolean') {
      msg.isRead = body.isRead;
    }
    saveStore(store);

    void (async () => {
      try {
        await supabase.from('contact_messages').update({ is_read: msg.isRead }).eq('id', id);
      } catch {}
    })();

    res.json({ message: msg });
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const store = loadStore();
    store.contactMessages = store.contactMessages.filter((m) => m.id !== id);
    saveStore(store);

    void (async () => {
      try {
        await supabase.from('contact_messages').delete().eq('id', id);
      } catch {}
    })();

    res.json({ ok: true });
  });

  app.put('/api/admin/catalog', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body as CatalogOverrides;
    const store = loadStore();
    store.catalog = {
      ...store.catalog,
      ...(body.siteSettings ? { siteSettings: body.siteSettings } : {}),
      ...(Array.isArray(body.vehicles) ? { vehicles: body.vehicles } : {}),
      ...(Array.isArray(body.routes) ? { routes: body.routes } : {}),
      ...(Array.isArray(body.ziyaratPackages) ? { ziyaratPackages: body.ziyaratPackages } : {}),
      ...(Array.isArray(body.faqs) ? { faqs: body.faqs } : {}),
      ...(Array.isArray(body.testimonials) ? { testimonials: body.testimonials } : {}),
    };
    saveStore(store);
    res.json({ catalog: store.catalog });
  });

  app.post('/api/admin/reset', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const store = loadStore();
    store.bookings = createInitialBookings();
    store.contactMessages = createInitialMessages();
    store.catalog = {};
    saveStore(store);
    res.json({
      bookings: store.bookings,
      contactMessages: store.contactMessages,
      catalog: store.catalog,
    });
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Sarmad Cabs server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
