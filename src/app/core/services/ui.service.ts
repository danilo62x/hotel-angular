import { Injectable, effect, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

interface PersistedState {
  darkMode: boolean;
  sidebarCollapsed: boolean;
}

const STORAGE_KEY = 'ht-ui';

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed?.state ?? parsed ?? {};
  } catch {
    return {};
  }
}

@Injectable({ providedIn: 'root' })
export class UiService {
  private toastId = 0;

  readonly darkMode = signal(false);
  readonly sidebarCollapsed = signal(false);
  readonly sidebarMobileOpen = signal(false);
  readonly toasts = signal<Toast[]>([]);

  constructor() {
    const persisted = loadPersisted();
    if (persisted.darkMode !== undefined) this.darkMode.set(persisted.darkMode);
    if (persisted.sidebarCollapsed !== undefined) this.sidebarCollapsed.set(persisted.sidebarCollapsed);

    effect(() => {
      const state: PersistedState = {
        darkMode: this.darkMode(),
        sidebarCollapsed: this.sidebarCollapsed(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version: 0 }));
      } catch {}
    });
  }

  toggleDarkMode(): void {
    this.darkMode.update((v) => !v);
    this.applyTheme();
  }

  setDarkMode(val: boolean): void {
    this.darkMode.set(val);
    this.applyTheme();
  }

  applyTheme(): void {
    const root = document.documentElement;
    if (this.darkMode()) root.classList.add('dark');
    else root.classList.remove('dark');
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  toggleSidebarMobile(val?: boolean): void {
    this.sidebarMobileOpen.set(val !== undefined ? val : !this.sidebarMobileOpen());
  }

  notify(message: string, type: ToastType = 'info', duration = 4000): void {
    const id = ++this.toastId;
    this.toasts.update((arr) => [...arr, { id, message, type, duration }]);
    setTimeout(() => this.dismissToast(id), duration);
  }

  notifySuccess(message: string): void {
    this.notify(message, 'success');
  }
  notifyError(message: string): void {
    this.notify(message, 'error');
  }
  notifyWarning(message: string): void {
    this.notify(message, 'warning');
  }

  dismissToast(id: number): void {
    this.toasts.update((arr) => arr.filter((t) => t.id !== id));
  }
}
