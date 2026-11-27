// Domain model for the hotel / PMS template. Human-readable labels render via
// i18n keys (room status, reservation status, channel, amenities); raw values
// (names, room numbers, documents, prices) live in the mock data and stores.

export type BedType = 'single' | 'double' | 'queen' | 'king' | 'twin';

export interface RoomType {
  id: number;
  slug: string;
  name: string;
  /** marketing description */
  description: string;
  /** max guests */
  capacity: number;
  bed: BedType;
  /** nightly base rate (BRL) */
  baseRate: number;
  /** room size in m² */
  size: number;
  /** i18n key suffixes under `amenities.<key>` */
  amenities: string[];
  /** number of gallery photos; URLs derived from slug via photoUrl() */
  photos: number;
  featured: boolean;
}

export type RoomStatus = 'livre' | 'ocupado' | 'limpeza' | 'manutencao' | 'reservado';

export interface Room {
  id: number;
  /** display number, e.g. "204" */
  number: string;
  floor: number;
  roomTypeId: number;
  status: RoomStatus;
}

export type ReservationStatus = 'confirmada' | 'checkin' | 'checkout' | 'cancelada' | 'noshow';
export type Channel = 'direto' | 'booking' | 'expedia' | 'airbnb';

export interface Reservation {
  id: number;
  /** human-friendly locator, e.g. "HT-2041" */
  code: string;
  guestId: number;
  roomTypeId: number;
  /** assigned room id — null until a room is allocated */
  roomId: number | null;
  /** ISO date yyyy-mm-dd */
  checkIn: string;
  checkOut: string;
  guests: number;
  status: ReservationStatus;
  channel: Channel;
  /** total stay value (BRL) */
  total: number;
  /** amount already paid (BRL) */
  paid: number;
  notes: string;
  createdAt: string;
}

export interface Guest {
  id: number;
  name: string;
  email: string;
  phone: string;
  /** document (CPF / passport) */
  document: string;
  country: string;
  /** loyalty tier i18n suffix under `tiers.<tier>` */
  tier: 'bronze' | 'prata' | 'ouro';
  /** number of past stays */
  stays: number;
  notes: string;
}

/** A nightly rate + availability override for a room type on a given date. */
export interface RateEntry {
  roomTypeId: number;
  /** ISO date yyyy-mm-dd */
  date: string;
  /** nightly rate (BRL) */
  rate: number;
  /** rooms open for sale that night */
  available: number;
  /** whether the type is closed for sale that night */
  closed: boolean;
}

export interface Amenity {
  /** i18n key suffix under `hotelAmenities.<key>` */
  key: string;
  icon: string;
}
