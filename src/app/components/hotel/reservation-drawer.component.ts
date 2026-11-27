import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { UiService } from '@app/core/services/ui.service';
import { LangService } from '@app/core/services/lang.service';
import { guestById, roomById, roomTypeById } from '@app/core/data/query';
import { formatCurrency, formatDate, nights } from '@app/core/lib/format';
import { IconComponent } from '../ui/icon-base.component';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { ReservationStatusPillComponent } from './status-pill.component';
import type { Reservation, ReservationStatus } from '@app/core/data/types';

const STATUSES: ReservationStatus[] = ['confirmada', 'checkin', 'checkout', 'cancelada', 'noshow'];

@Component({
  selector: 'app-reservation-drawer',
  standalone: true,
  imports: [
    TranslocoModule,
    IconComponent,
    AvatarComponent,
    BadgeComponent,
    ReservationStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (reservation(); as res) {
      <div class="fixed inset-0 z-[80] flex justify-end bg-gray-900/50" (click)="onBackdrop($event)">
        <aside class="surface-card flex h-full w-full max-w-md flex-col border-l shadow-theme-xl">
          <header class="flex items-center justify-between border-b border-themed px-5 py-4">
            <div>
              <h3 class="text-base font-semibold text-heading">{{ res.code }}</h3>
              <div class="mt-1"><app-reservation-status-pill [status]="res.status" /></div>
            </div>
            <button
              type="button"
              (click)="closed.emit()"
              class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              [attr.aria-label]="'common.close' | transloco"
            >
              <app-icon name="x" [size]="20" />
            </button>
          </header>

          <div class="flex-1 space-y-6 overflow-y-auto px-5 py-5">
            <div class="flex items-center gap-3">
              <app-avatar [name]="guest()?.name" size="lg" />
              <div>
                <p class="text-lg font-semibold text-heading">{{ guest()?.name }}</p>
                <p class="text-sm text-muted">{{ guest()?.email }}</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800"><app-icon name="calendar" [size]="16" /></span>
                <div><p class="text-xs text-muted">{{ 'booking.checkIn' | transloco }}</p><p class="text-sm font-medium text-heading">{{ checkInLabel() }}</p></div>
              </div>
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800"><app-icon name="calendar" [size]="16" /></span>
                <div><p class="text-xs text-muted">{{ 'booking.checkOut' | transloco }}</p><p class="text-sm font-medium text-heading">{{ checkOutLabel() }}</p></div>
              </div>
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800"><app-icon name="bed" [size]="16" /></span>
                <div><p class="text-xs text-muted">{{ 'reservations.roomType' | transloco }}</p><p class="text-sm font-medium text-heading">{{ roomType()?.name ?? '—' }}</p></div>
              </div>
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800"><app-icon name="door" [size]="16" /></span>
                <div><p class="text-xs text-muted">{{ 'reservations.room' | transloco }}</p><p class="text-sm font-medium text-heading">{{ room() ? room()!.number : ('reservations.unassigned' | transloco) }}</p></div>
              </div>
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800"><app-icon name="users" [size]="16" /></span>
                <div><p class="text-xs text-muted">{{ 'booking.guests' | transloco }}</p><p class="text-sm font-medium text-heading">{{ guestsLabel() }}</p></div>
              </div>
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800"><app-icon name="globe" [size]="16" /></span>
                <div><p class="text-xs text-muted">{{ 'reservations.channel' | transloco }}</p><p class="text-sm font-medium text-heading">{{ 'channels.' + res.channel | transloco }}</p></div>
              </div>
            </div>

            <div class="rounded-xl border border-themed p-4">
              <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ 'reservations.billing' | transloco }}</p>
              <div class="space-y-1.5 text-sm">
                <div class="flex justify-between"><span class="text-muted">{{ nightsLabel() }}</span><span class="text-heading">{{ totalLabel() }}</span></div>
                <div class="flex justify-between"><span class="text-muted">{{ 'reservations.paid' | transloco }}</span><span class="text-success-600">{{ paidLabel() }}</span></div>
                <div class="flex justify-between border-t border-themed pt-1.5 font-semibold"><span class="text-heading">{{ 'reservations.balance' | transloco }}</span><span [class]="balance() > 0 ? 'text-error-600' : 'text-success-600'">{{ balanceLabel() }}</span></div>
              </div>
            </div>

            @if (res.notes) {
              <div>
                <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ 'reservations.notes' | transloco }}</p>
                <p class="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{{ res.notes }}</p>
              </div>
            }

            <div>
              <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ 'reservations.changeStatus' | transloco }}</p>
              <div class="flex flex-wrap gap-2">
                @for (s of statuses; track s) {
                  <button
                    type="button"
                    (click)="setStatus(res, s)"
                    [class]="
                      'rounded-lg border px-3 py-1.5 text-sm font-medium transition ' +
                      (res.status === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')
                    "
                  >
                    {{ 'reservationStatuses.' + s | transloco }}
                  </button>
                }
              </div>
            </div>

            @if (guest()?.tier === 'ouro') {
              <app-badge color="warning" icon="star">{{ 'reservations.vipGuest' | transloco }}</app-badge>
            }
          </div>
        </aside>
      </div>
    }
  `,
})
export class ReservationDrawerComponent {
  private pms = inject(PmsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  readonly reservation = input.required<Reservation | null>();
  readonly closed = output<void>();

  protected readonly statuses = STATUSES;

  protected readonly guest = computed(() => {
    const r = this.reservation();
    return r ? guestById(this.pms.guests(), r.guestId) : undefined;
  });
  protected readonly roomType = computed(() => {
    const r = this.reservation();
    return r ? roomTypeById(this.pms.roomTypes(), r.roomTypeId) : undefined;
  });
  protected readonly room = computed(() => {
    const r = this.reservation();
    return r ? roomById(this.pms.rooms(), r.roomId) : undefined;
  });
  protected readonly balance = computed(() => {
    const r = this.reservation();
    return r ? r.total - r.paid : 0;
  });

  protected readonly checkInLabel = computed(() => this.fmtDate(this.reservation()?.checkIn));
  protected readonly checkOutLabel = computed(() => this.fmtDate(this.reservation()?.checkOut));
  protected readonly totalLabel = computed(() => formatCurrency(this.reservation()?.total ?? 0, this.langSvc.lang()));
  protected readonly paidLabel = computed(() => formatCurrency(this.reservation()?.paid ?? 0, this.langSvc.lang()));
  protected readonly balanceLabel = computed(() => formatCurrency(this.balance(), this.langSvc.lang()));
  protected readonly guestsLabel = computed(() => {
    const c = this.reservation()?.guests ?? 0;
    const key = c === 1 ? 'booking.guestCount' : 'booking.guestCount_plural';
    return this.transloco.translate(key, { count: c });
  });
  protected readonly nightsLabel = computed(() => {
    const r = this.reservation();
    const n = r ? nights(r.checkIn, r.checkOut) : 0;
    const key = n === 1 ? 'reservations.nights' : 'reservations.nights_plural';
    return this.transloco.translate(key, { count: n });
  });

  private fmtDate(iso?: string): string {
    return iso ? formatDate(iso, this.langSvc.lang()) : '';
  }

  protected setStatus(res: Reservation, s: ReservationStatus): void {
    this.pms.setReservationStatus(res.id, s);
    this.ui.notifySuccess(this.transloco.translate('reservations.statusUpdated'));
  }

  protected onBackdrop(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.reservation()) this.closed.emit();
  }
}
