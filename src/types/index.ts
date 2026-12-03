export type CurrencyCode = 'SAR' | 'USD';

export type ServiceType = 'airport' | 'intercity' | 'ziyarat' | 'custom';

export type UserRole = 'customer' | 'admin';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Driver Assigned'
  | 'Completed'
  | 'Cancelled';

export type VehicleCategory =
  | 'Economy Sedan'
  | 'Premium Sedan'
  | 'Hyundai Staria'
  | 'Toyota Hiace'
  | 'Premium SUVs'
  | 'Large Group Vehicles';

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  tagline: string;
  seats: number;
  doors: number;
  luggageCount: number;
  luggageLabel: string;
  startingFareSar: number;
  fareMultiplier: number;
  images: string[];
  features: string[];
  shortDescription: string;
  fullDescription: string;
  idealFor: string[];
  featured?: boolean;
}

export interface TransferRoute {
  id: string;
  type: 'airport' | 'intercity' | 'local';
  from: string;
  to: string;
  label: string;
  distanceKm: number;
  durationLabel: string;
  baseFareSar: number;
  popular?: boolean;
  viaStop?: string;
  highlights: string[];
  image: string;
}

export type ZiyaratRegion = 'Makkah' | 'Madinah' | 'Taif' | 'Badr';

export interface ZiyaratPackage {
  id: string;
  slug: string;
  region: ZiyaratRegion;
  title: string;
  subtitle: string;
  duration: string;
  baseFareSar: number;
  description: string;
  stops: string[];
  includes: string[];
  image: string;
  recommendedVehicleIds: string[];
}

export interface DestinationInfo {
  id: string;
  slug: string;
  name: string;
  arabicLabel: string;
  tagline: string;
  description: string;
  heroImage: string;
  services: string[];
  highlights: string[];
  popularRouteIds: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  tripTag: string;
  quote: string;
  image: string;
  rating: number;
}

export type FaqCategory =
  | 'Airport Transfers'
  | 'Ziyarat'
  | 'Booking'
  | 'Payments'
  | 'Cancellations';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export interface PassengerInfo {
  fullName: string;
  email: string;
  phone: string;
  flightNumber: string;
  hotelName: string;
  specialRequests: string;
}

export interface RideBookingItem {
  id: string;
  serviceType: ServiceType;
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

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface BookingRecord {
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

export interface SiteSettings {
  brandName: string;
  brandTagline: string;
  phoneDisplay: string;
  phoneShort: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  whatsappDisplay: string;
  whatsappHref: string;
  addressLine: string;
  addressCity: string;
  hours: string;
  placeholderNote: string;
  sarPerUsd: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface TrackedBookingSummary {
  id: string;
  reference: string;
  createdAt: string;
  status: BookingStatus;
  mode: 'single' | 'cart';
  rides: RideBookingItem[];
  passengerName: string;
  maskedEmail: string;
  hotelName: string;
  flightNumber: string;
  totalFareSar: number;
  driverNotes: string;
}

