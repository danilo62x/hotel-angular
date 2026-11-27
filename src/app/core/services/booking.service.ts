import { Injectable, effect, signal } from '@angular/core';
import { addDays, todayISO } from '../lib/format';

interface PersistedBooking {
  checkIn: string;
  checkOut: string;
  guests: number;
  roomTypeSlug: string | null;
}

const STORAGE_KEY = 'ht-booking';

function loadPersisted(): Partial<PersistedBooking> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed?.state ?? parsed ?? {};
  } catch {
    return {};
  }
}

/** Public-site booking draft: persisted so the search survives navigation. */
@Injectable({ providedIn: 'root' })
export class BookingService {
  readonly checkIn = signal(todayISO());
  readonly checkOut = signal(addDays(todayISO(), 2));
  readonly guests = signal(2);
  /** room type slug selected for the current booking flow */
  readonly roomTypeSlug = signal<string | null>(null);

  constructor() {
    const p = loadPersisted();
    if (p.checkIn) this.checkIn.set(p.checkIn);
    if (p.checkOut) this.checkOut.set(p.checkOut);
    if (p.guests !== undefined) this.guests.set(p.guests);
    if (p.roomTypeSlug !== undefined) this.roomTypeSlug.set(p.roomTypeSlug);

    effect(() => {
      const state: PersistedBooking = {
        checkIn: this.checkIn(),
        checkOut: this.checkOut(),
        guests: this.guests(),
        roomTypeSlug: this.roomTypeSlug(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version: 0 }));
      } catch {}
    });
  }

  setDates(checkIn: string, checkOut: string): void {
    this.checkIn.set(checkIn);
    this.checkOut.set(checkOut);
  }

  setGuests(guests: number): void {
    this.guests.set(Math.max(1, guests));
  }

  selectRoomType(slug: string | null): void {
    this.roomTypeSlug.set(slug);
  }

  reset(): void {
    this.checkIn.set(todayISO());
    this.checkOut.set(addDays(todayISO(), 2));
    this.guests.set(2);
    this.roomTypeSlug.set(null);
  }
}
