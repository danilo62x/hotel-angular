import { Injectable, effect, signal } from '@angular/core';
import { GUESTS, RATES, RESERVATIONS, ROOMS, ROOM_TYPES, photoUrl } from '../data/mock';
import { nights } from '../lib/format';
import type {
  Channel,
  Guest,
  RateEntry,
  Reservation,
  ReservationStatus,
  Room,
  RoomStatus,
  RoomType,
} from '../data/types';
import type { ReservationFilters } from '../data/query';

export interface NewReservationInput {
  guestId: number;
  roomTypeId: number;
  roomId?: number | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  channel: Channel;
  notes?: string;
}

const STORAGE_KEY = 'ht-pms';
const DEFAULT_FILTERS: ReservationFilters = { query: '', status: '', channel: '', from: '', to: '' };

interface PersistedPms {
  rooms: Room[];
  reservations: Reservation[];
  guests: Guest[];
  rates: RateEntry[];
  filters: ReservationFilters;
}

function loadPersisted(): Partial<PersistedPms> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed?.state ?? parsed ?? {};
  } catch {
    return {};
  }
}

let seq = 5000;
const nextId = () => ++seq;

@Injectable({ providedIn: 'root' })
export class PmsService {
  readonly roomTypes = signal<RoomType[]>(ROOM_TYPES);
  readonly rooms = signal<Room[]>(ROOMS);
  readonly reservations = signal<Reservation[]>(RESERVATIONS);
  readonly guests = signal<Guest[]>(GUESTS);
  readonly rates = signal<RateEntry[]>(RATES);
  /** persisted reservation list filters */
  readonly filters = signal<ReservationFilters>(DEFAULT_FILTERS);

  readonly photoUrl = photoUrl;

  constructor() {
    const p = loadPersisted();
    if (p.rooms) this.rooms.set(p.rooms);
    if (p.reservations) this.reservations.set(p.reservations);
    if (p.guests) this.guests.set(p.guests);
    if (p.rates) this.rates.set(p.rates);
    if (p.filters) this.filters.set(p.filters);

    effect(() => {
      const state: PersistedPms = {
        rooms: this.rooms(),
        reservations: this.reservations(),
        guests: this.guests(),
        rates: this.rates(),
        filters: this.filters(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version: 0 }));
      } catch {}
    });
  }

  // reservations
  createReservation(input: NewReservationInput): Reservation {
    const id = nextId();
    const rt = this.roomTypes().find((r) => r.id === input.roomTypeId);
    const total = (rt?.baseRate ?? 0) * Math.max(1, nights(input.checkIn, input.checkOut));
    const reservation: Reservation = {
      id,
      code: `HT-${3000 + id}`,
      guestId: input.guestId,
      roomTypeId: input.roomTypeId,
      roomId: input.roomId ?? null,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      guests: input.guests,
      status: 'confirmada',
      channel: input.channel,
      total,
      paid: 0,
      notes: input.notes ?? '',
      createdAt: new Date().toISOString(),
    };
    this.reservations.update((arr) => [reservation, ...arr]);
    return reservation;
  }

  setReservationStatus(id: number, status: ReservationStatus): void {
    this.reservations.update((arr) => arr.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  checkIn(reservationId: number, roomId: number): void {
    this.reservations.update((arr) =>
      arr.map((r) => (r.id === reservationId ? { ...r, status: 'checkin', roomId } : r))
    );
    this.rooms.update((arr) => arr.map((rm) => (rm.id === roomId ? { ...rm, status: 'ocupado' } : rm)));
  }

  checkOut(reservationId: number): void {
    const res = this.reservations().find((r) => r.id === reservationId);
    this.reservations.update((arr) =>
      arr.map((r) => (r.id === reservationId ? { ...r, status: 'checkout', paid: r.total } : r))
    );
    if (res?.roomId) {
      this.rooms.update((arr) =>
        arr.map((rm) => (rm.id === res.roomId ? { ...rm, status: 'limpeza' } : rm))
      );
    }
  }

  // rooms
  setRoomStatus(roomId: number, status: RoomStatus): void {
    this.rooms.update((arr) => arr.map((rm) => (rm.id === roomId ? { ...rm, status } : rm)));
  }

  // rates / availability
  setRate(roomTypeId: number, date: string, rate: number): void {
    this.rates.update((arr) =>
      arr.map((e) => (e.roomTypeId === roomTypeId && e.date === date ? { ...e, rate } : e))
    );
  }

  toggleClosed(roomTypeId: number, date: string): void {
    this.rates.update((arr) =>
      arr.map((e) => (e.roomTypeId === roomTypeId && e.date === date ? { ...e, closed: !e.closed } : e))
    );
  }

  // guests
  addGuest(g: Omit<Guest, 'id' | 'stays'> & { stays?: number }): Guest {
    const id = nextId();
    const guest: Guest = { ...g, id, stays: g.stays ?? 0 };
    this.guests.update((arr) => [guest, ...arr]);
    return guest;
  }

  // filters
  setFilters(patch: Partial<ReservationFilters>): void {
    this.filters.update((f) => ({ ...f, ...patch }));
  }
  resetFilters(): void {
    this.filters.set(DEFAULT_FILTERS);
  }

  reset(): void {
    this.roomTypes.set(ROOM_TYPES);
    this.rooms.set(ROOMS);
    this.reservations.set(RESERVATIONS);
    this.guests.set(GUESTS);
    this.rates.set(RATES);
    this.filters.set(DEFAULT_FILTERS);
  }
}
