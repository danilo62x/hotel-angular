import { nights } from '../lib/format';
import type {
  Channel,
  Guest,
  RateEntry,
  Reservation,
  ReservationStatus,
  Room,
  RoomType,
} from './types';

// ---- Lookups ------------------------------------------------------------

export function roomTypeBySlug(list: RoomType[], slug: string): RoomType | undefined {
  return list.find((r) => r.slug === slug);
}

export function roomTypeById(list: RoomType[], id: number): RoomType | undefined {
  return list.find((r) => r.id === id);
}

export function guestById(list: Guest[], id: number): Guest | undefined {
  return list.find((g) => g.id === id);
}

export function roomById(list: Room[], id: number | null): Room | undefined {
  if (id == null) return undefined;
  return list.find((r) => r.id === id);
}

export function reservationByCode(list: Reservation[], code: string): Reservation | undefined {
  return list.find((r) => r.code === code);
}

// ---- Room-type public filtering ----------------------------------------

export interface RoomTypeFilters {
  capacity?: number;
  minRate?: number;
  maxRate?: number;
  amenities?: string[];
}

export function filterRoomTypes(list: RoomType[], f: RoomTypeFilters): RoomType[] {
  let out = list;
  if (f.capacity) out = out.filter((r) => r.capacity >= f.capacity!);
  if (f.minRate != null) out = out.filter((r) => r.baseRate >= f.minRate!);
  if (f.maxRate != null) out = out.filter((r) => r.baseRate <= f.maxRate!);
  if (f.amenities && f.amenities.length) out = out.filter((r) => f.amenities!.every((a) => r.amenities.includes(a)));
  return out;
}

// ---- Reservation search / filter / paginate ----------------------------

export interface ReservationFilters {
  query?: string;
  status?: ReservationStatus | '';
  channel?: Channel | '';
  /** ISO date — reservations active on/after this check-in */
  from?: string;
  /** ISO date — reservations with check-in on/before this date */
  to?: string;
}

export function searchReservations(list: Reservation[], guests: Guest[], query: string): Reservation[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((r) => {
    const g = guestById(guests, r.guestId);
    return (
      r.code.toLowerCase().includes(q) ||
      (g ? g.name.toLowerCase().includes(q) : false) ||
      (g ? g.email.toLowerCase().includes(q) : false)
    );
  });
}

export function filterReservations(list: Reservation[], guests: Guest[], f: ReservationFilters): Reservation[] {
  let out = list;
  if (f.query) out = searchReservations(out, guests, f.query);
  if (f.status) out = out.filter((r) => r.status === f.status);
  if (f.channel) out = out.filter((r) => r.channel === f.channel);
  if (f.from) out = out.filter((r) => r.checkOut >= f.from!);
  if (f.to) out = out.filter((r) => r.checkIn <= f.to!);
  return out;
}

export interface Paged<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
}

export function paginate<T>(list: T[], page: number, pageSize: number): Paged<T> {
  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safe = Math.min(Math.max(1, page), pageCount);
  const start = (safe - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), page: safe, pageCount, total };
}

// ---- Room map -----------------------------------------------------------

export interface FloorGroup {
  floor: number;
  rooms: Room[];
}

/** Rooms grouped by floor, ascending floor / room number. */
export function roomsByFloor(rooms: Room[]): FloorGroup[] {
  const map = new Map<number, Room[]>();
  for (const r of rooms) {
    if (!map.has(r.floor)) map.set(r.floor, []);
    map.get(r.floor)!.push(r);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([floor, list]) => ({ floor, rooms: [...list].sort((a, b) => a.number.localeCompare(b.number)) }));
}

export function countRoomsByStatus(rooms: Room[]): Record<Room['status'], number> {
  const out: Record<Room['status'], number> = { livre: 0, ocupado: 0, limpeza: 0, manutencao: 0, reservado: 0 };
  for (const r of rooms) out[r.status]++;
  return out;
}

// ---- Arrivals / departures / in-house ----------------------------------

export function arrivalsToday(reservations: Reservation[], today: string): Reservation[] {
  return reservations.filter((r) => r.checkIn === today && (r.status === 'confirmada' || r.status === 'checkin'));
}

export function departuresToday(reservations: Reservation[], today: string): Reservation[] {
  return reservations.filter((r) => r.checkOut === today && (r.status === 'checkin' || r.status === 'checkout'));
}

/** Reservations currently in-house: checked in and spanning today. */
export function inHouse(reservations: Reservation[], today: string): Reservation[] {
  return reservations.filter((r) => r.status === 'checkin' && r.checkIn <= today && r.checkOut > today);
}

// ---- Dashboard metrics --------------------------------------------------

export interface HotelMetrics {
  /** occupancy as a percentage (0-100) */
  occupancy: number;
  /** Average Daily Rate (BRL) — revenue of occupied rooms / occupied rooms */
  adr: number;
  /** Revenue Per Available Room (BRL) — ADR × occupancy */
  revpar: number;
  occupiedRooms: number;
  totalRooms: number;
  arrivals: number;
  departures: number;
  /** revenue booked for stays active today (BRL) */
  revenueToday: number;
}

/**
 * Core PMS metrics. Occupancy = occupied (or reserved) rooms / total rooms.
 * ADR = total room revenue of in-house stays / occupied rooms.
 * RevPAR = ADR × occupancy rate = room revenue / total rooms.
 */
export function computeMetrics(
  rooms: Room[],
  reservations: Reservation[],
  roomTypes: RoomType[],
  today: string
): HotelMetrics {
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => r.status === 'ocupado').length;
  const stays = inHouse(reservations, today);

  // Room revenue earned tonight = sum of per-night rate (total / nights) for in-house stays.
  let roomRevenue = 0;
  for (const r of stays) {
    const n = Math.max(1, nights(r.checkIn, r.checkOut));
    roomRevenue += r.total / n;
  }
  // Fall back to base rate of occupied rooms if no in-house stays matched.
  if (roomRevenue === 0 && occupiedRooms > 0) {
    for (const room of rooms.filter((r) => r.status === 'ocupado')) {
      const rt = roomTypeById(roomTypes, room.roomTypeId);
      roomRevenue += rt?.baseRate ?? 0;
    }
  }

  const soldRooms = Math.max(occupiedRooms, stays.length);
  const occupancy = totalRooms ? Math.round((soldRooms / totalRooms) * 100) : 0;
  const adr = soldRooms ? Math.round(roomRevenue / soldRooms) : 0;
  const revpar = totalRooms ? Math.round(roomRevenue / totalRooms) : 0;

  return {
    occupancy,
    adr,
    revpar,
    occupiedRooms: soldRooms,
    totalRooms,
    arrivals: arrivalsToday(reservations, today).length,
    departures: departuresToday(reservations, today).length,
    revenueToday: Math.round(roomRevenue),
  };
}

const CHANNELS: Channel[] = ['direto', 'booking', 'expedia', 'airbnb'];

/** Revenue grouped by booking channel (excludes cancelled / no-show). */
export function revenueByChannel(reservations: Reservation[]): Record<Channel, number> {
  const out: Record<Channel, number> = { direto: 0, booking: 0, expedia: 0, airbnb: 0 };
  for (const r of reservations) {
    if (r.status === 'cancelada' || r.status === 'noshow') continue;
    out[r.channel] += r.total;
  }
  return out;
}

export function channelOrder(): Channel[] {
  return CHANNELS;
}

/** Total confirmed/realized revenue (excludes cancelled / no-show). */
export function totalRevenue(reservations: Reservation[]): number {
  return reservations
    .filter((r) => r.status !== 'cancelada' && r.status !== 'noshow')
    .reduce((s, r) => s + r.total, 0);
}

// ---- Availability -------------------------------------------------------

/** Rate entries for a room type within a date range (inclusive of from, exclusive of to). */
export function ratesForType(rates: RateEntry[], roomTypeId: number, from?: string, to?: string): RateEntry[] {
  return rates
    .filter((e) => e.roomTypeId === roomTypeId)
    .filter((e) => (from ? e.date >= from : true) && (to ? e.date < to : true))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function rateOn(rates: RateEntry[], roomTypeId: number, date: string): RateEntry | undefined {
  return rates.find((e) => e.roomTypeId === roomTypeId && e.date === date);
}

/**
 * Whether a room type is available for the whole stay (every night open and
 * with stock). Used by the public booking flow.
 */
export function isAvailable(rates: RateEntry[], roomTypeId: number, checkIn: string, checkOut: string): boolean {
  const span = ratesForType(rates, roomTypeId, checkIn, checkOut);
  if (span.length === 0) return true; // no data → assume bookable
  return span.every((e) => !e.closed && e.available > 0);
}

/** Sum of nightly rates across a stay (for a price quote). */
export function quoteStay(rates: RateEntry[], roomTypeId: number, checkIn: string, checkOut: string, fallbackRate: number): number {
  const span = ratesForType(rates, roomTypeId, checkIn, checkOut);
  if (span.length === 0) {
    return fallbackRate * Math.max(1, nights(checkIn, checkOut));
  }
  return span.reduce((s, e) => s + e.rate, 0);
}

/** Unique sorted dates present in the rate table (for the rate calendar header). */
export function rateDates(rates: RateEntry[]): string[] {
  return Array.from(new Set(rates.map((e) => e.date))).sort();
}
