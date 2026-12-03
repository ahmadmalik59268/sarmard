export type CurrencyCode = 'SAR' | 'USD';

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
  doors: number;
  seats: number;
  luggageCount: number;
  luggageLabel: string;
  startingFareSar: number;
  fareMultiplier: number;
  images: string[];
  badge?: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  idealFor: string[];
}

export type RouteServiceType = 'airport' | 'intercity' | 'local';

export interface TransferRoute {
  id: string;
  type: RouteServiceType;
  from: string;
  to: string;
  label: string;
  distanceKm: number;
  durationLabel: string;
  baseFareSar: number;
  popular: boolean;
  viaNote?: string;
  highlights: string[];
  image: string;
}

export type ZiyaratRegion = 'Makkah' | 'Madinah' | 'Taif' | 'Badr';

export interface ZiyaratPackage {
  id: string;
  slug: string;
  region: ZiyaratRegion;
  title: string;
  duration: string;
  baseFareSar: number;
  description: string;
  stops: string[];
  includes: string[];
  image: string;
  recommendedVehicleIds: string[];
}

export interface DestinationGuide {
  id: string;
  slug: string;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  image: string;
  services: string[];
  highlights: string[];
  popularRouteIds: string[];
}

export interface Testimonial {
  id: string;
  author: string;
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
  featuredOnHome?: boolean;
}

export type BookingServiceMode =
  | 'airport'
  | 'intercity'
  | 'ziyarat'
  | 'custom';

export interface PassengerInfo {
  fullName: string;
  email: string;
  phone: string;
  flightNumber: string;
  hotelAddress: string;
  specialRequests: string;
}

export interface CartItem {
  id: string;
  serviceMode: BookingServiceMode;
  title: string;
  pickupLocation: string;
  dropoffLocation: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  vehicleId: string;
  vehicleName: string;
  ziyaratPackageId?: string;
  includeMiqatStop?: boolean;
  includeChildSeat?: boolean;
  fareSar: number;
}

export interface BookingDraft {
  serviceMode: BookingServiceMode;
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
  passengerInfo: PassengerInfo;
}

export interface ConfirmedBooking {
  referenceCode: string;
  createdAt: string;
  items: CartItem[];
  passengerInfo: PassengerInfo;
  totalSar: number;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}
