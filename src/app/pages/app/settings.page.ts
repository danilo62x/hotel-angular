import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '@app/core/services/auth.service';
import { PmsService } from '@app/core/services/pms.service';
import { UiService } from '@app/core/services/ui.service';
import { LangService } from '@app/core/services/lang.service';
import { formatCurrency } from '@app/core/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    ReactiveFormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, AvatarComponent,
    BadgeComponent, SwitchToggleComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'settings.title' | transloco" [subtitle]="'settings.subtitle' | transloco" />
    <div class="surface-card rounded-2xl border p-6">
      <app-tabs [tabs]="tabs()" [value]="tab()" (changed)="tab.set($event)" />

      <div class="pt-5 text-sm text-body">
        @if (tab() === 0) {
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="max-w-xl space-y-4">
            <div class="flex items-center gap-4">
              <app-avatar [name]="auth.user()?.name" size="lg" />
              <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ 'settings.profile.changePhoto' | transloco }}
              </button>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ 'settings.profile.name' | transloco }}</label>
                <input formControlName="name" [class]="ctrl" />
              </div>
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ 'settings.profile.email' | transloco }}</label>
                <input type="email" formControlName="email" [class]="ctrl" />
              </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ 'settings.profile.role' | transloco }}</label>
                <input formControlName="role" [class]="ctrl" />
              </div>
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ 'settings.profile.phone' | transloco }}</label>
                <input formControlName="phone" [class]="ctrl" />
              </div>
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ 'settings.profile.save' | transloco }}
            </button>
          </form>
        }

        @if (tab() === 1) {
          <div class="space-y-6">
            <form [formGroup]="hotelForm" (ngSubmit)="saveHotel()" class="max-w-xl space-y-4">
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ 'settings.hotel.hotelName' | transloco }}</label>
                <input formControlName="hotelName" [class]="ctrl" />
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ 'settings.hotel.checkInTime' | transloco }}</label>
                  <input type="time" formControlName="checkInTime" [class]="ctrl" />
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ 'settings.hotel.checkOutTime' | transloco }}</label>
                  <input type="time" formControlName="checkOutTime" [class]="ctrl" />
                </div>
              </div>
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ 'settings.hotel.address' | transloco }}</label>
                <input formControlName="address" [class]="ctrl" />
              </div>
              <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ 'common.save' | transloco }}
              </button>
            </form>

            <div>
              <p class="mb-3 text-sm font-semibold text-heading">{{ 'settings.hotel.roomTypes' | transloco }}</p>
              <ul class="divide-y divide-themed rounded-xl border border-themed">
                @for (rt of pms.roomTypes(); track rt.id) {
                  <li class="flex items-center gap-3 px-4 py-3">
                    <div class="flex-1">
                      <p class="text-sm font-medium text-heading">{{ rt.name }}</p>
                      <p class="text-xs text-muted">{{ roomCountLabel(roomCount(rt.id)) }} · {{ rt.size }} m²</p>
                    </div>
                    <span class="text-sm font-semibold text-heading">{{ currency(rt.baseRate) }}</span>
                    <app-badge [color]="rt.featured ? 'brand' : 'gray'">{{ rt.featured ? ('rooms.featured' | transloco) : ('beds.' + rt.bed | transloco) }}</app-badge>
                  </li>
                }
              </ul>
            </div>
          </div>
        }

        @if (tab() === 2) {
          <div class="max-w-xl">
            @for (row of notifRows; track row) {
              <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                <div>
                  <p class="text-sm font-medium text-heading">{{ 'settings.notifications.' + row | transloco }}</p>
                  <p class="text-xs text-muted">{{ 'settings.notifications.' + row + 'Desc' | transloco }}</p>
                </div>
                <app-switch-toggle [checked]="notif()[row]" (changed)="setNotif(row, $event)" />
              </div>
            }
            <button type="button" (click)="saveNotifications()" class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ 'common.save' | transloco }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class SettingsPageComponent {
  protected auth = inject(AuthService);
  protected pms = inject(PmsService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  protected readonly ctrl = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body';
  protected tab = signal(0);

  protected readonly notifRows = ['newReservation', 'checkinReminder', 'lowAvailability', 'dailyReport'] as const;
  protected notif = signal<Record<string, boolean>>({
    newReservation: true,
    checkinReminder: true,
    lowAvailability: false,
    dailyReport: true,
  });

  protected profileForm = this.fb.group({
    name: [this.auth.user()?.name ?? ''],
    email: [this.auth.user()?.email ?? ''],
    role: [this.auth.user()?.role ?? ''],
    phone: [this.auth.user()?.phone ?? ''],
  });

  protected hotelForm = this.fb.group({
    hotelName: ['Hotel Vista Mar'],
    checkInTime: ['14:00'],
    checkOutTime: ['12:00'],
    address: [this.transloco.translate('contact.addressValue')],
  });

  protected readonly tabs = computed<TabItem[]>(() => {
    this.langSvc.lang();
    return [
      { label: this.transloco.translate('settings.tabs.profile'), icon: 'user' },
      { label: this.transloco.translate('settings.tabs.hotel'), icon: 'building' },
      { label: this.transloco.translate('settings.tabs.notifications'), icon: 'bell' },
    ];
  });

  protected saveProfile(): void {
    const v = this.profileForm.value;
    this.auth.updateProfile({
      name: v.name ?? '',
      email: v.email ?? '',
      role: v.role ?? '',
      phone: v.phone ?? '',
    });
    this.ui.notifySuccess(this.transloco.translate('settings.profile.saved'));
  }

  protected saveHotel(): void {
    this.ui.notifySuccess(this.transloco.translate('settings.hotel.saved'));
  }

  protected saveNotifications(): void {
    this.ui.notifySuccess(this.transloco.translate('settings.notifications.saved'));
  }

  protected setNotif(key: string, v: boolean): void {
    this.notif.update((n) => ({ ...n, [key]: v }));
  }

  protected roomCount = (id: number) => this.pms.rooms().filter((r) => r.roomTypeId === id).length;
  protected roomCountLabel(c: number): string {
    const key = c === 1 ? 'settings.hotel.roomCount' : 'settings.hotel.roomCount_plural';
    return this.transloco.translate(key, { count: c });
  }
  protected currency = (v: number) => formatCurrency(v, this.langSvc.lang());
}
