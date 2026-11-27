import { Injectable, computed, effect, signal } from '@angular/core';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
}

/** Suggested demo account shown on the login screen. Any email/password works. */
export const DEMO_CREDENTIALS = { email: 'recepcao@hotel.com', password: 'demo123' };

const STORAGE_KEY = 'ht-auth';

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // zustand persist shape: { state: { user }, version }
    return parsed?.state?.user ?? parsed?.user ?? null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(loadUser());
  readonly isAuthenticated = computed(() => this.user() !== null);

  constructor() {
    effect(() => {
      const user = this.user();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { user }, version: 0 }));
      } catch {}
    });
  }

  // Mock auth: any non-empty email/password logs in.
  async login(email: string, password: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    if (!email || !password) return false;
    const isDemo = email === DEMO_CREDENTIALS.email;
    const raw = email.split('@')[0].replace(/[._-]/g, ' ') || 'Recepção';
    const name = isDemo ? 'Helena Castro' : raw.charAt(0).toUpperCase() + raw.slice(1);
    this.user.set({ id: 1, name, email, role: 'Recepção', phone: '+55 11 4000-2000' });
    return true;
  }

  async register(name: string, email: string, password: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    if (!name || !email || !password) return false;
    this.user.set({ id: 1, name, email, role: 'Recepção', phone: '' });
    return true;
  }

  logout(): void {
    this.user.set(null);
  }

  updateProfile(patch: Partial<User>): void {
    const user = this.user();
    if (!user) return;
    this.user.set({ ...user, ...patch });
  }
}
