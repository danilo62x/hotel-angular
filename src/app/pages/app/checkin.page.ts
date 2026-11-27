import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { UiService } from '@app/core/services/ui.service';
import { LangService } from '@app/core/services/lang.service';
import { TODAY } from '@app/core/data/mock';
import { arrivalsToday, departuresToday, guestById, roomTypeById, roomById } from '@app/core/data/query';
import { formatCurrency, formatDate } from '@app/core/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { ModalBaseComponent } from '@app/components/ui/modal-base.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import type { Reservation } from '@app/core/data/types';

@Component({
  selector: 'app-checkin-page',
  standalone: true,
  imports: [
    FormsModule, NgTemplateOutlet, TranslocoModule, PageHeaderComponent, TabsComponent, ModalBaseComponent,
    AvatarComponent, BadgeComponent, EmptyStateComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'checkin.title' | transloco" [subtitle]="'checkin.subtitle' | transloco" />

    <app-tabs [tabs]="tabs()" [value]="tab()" (changed)="tab.set($event)" />

    <div class="pt-5">
      @if (tab() === 0) {
        @if (arrivals().length === 0) {
          <app-empty-state icon="log-in" [title]="'checkin.noArrivals' | transloco" />
        } @else {
          <div class="space-y-3">
            @for (r of arrivals(); track r.id) {
              <ng-container *ngTemplateOutlet="rowTpl; context: { $implicit: r, kind: 'arrival' }" />
            }
          </div>
        }
      } @else {
        @if (departures().length === 0) {
          <app-empty-state icon="logout" [title]="'checkin.noDepartures' | transloco" />
        } @else {
          <div class="space-y-3">
            @for (r of departures(); track r.id) {
              <ng-container *ngTemplateOutlet="rowTpl; context: { $implicit: r, kind: 'departure' }" />
            }
          </div>
        }
      }
    </div>

    <ng-template #rowTpl let-r let-kind="kind">
      <div class="surface-card flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
        <div class="flex flex-1 items-center gap-3">
          <app-avatar [name]="guestName(r.guestId)" size="md" />
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <p class="truncate font-semibold text-heading">{{ guestName(r.guestId) }}</p>
              @if (guestTier(r.guestId) === 'ouro') { <app-badge color="warning" icon="star">VIP</app-badge> }
            </div>
            <p class="truncate text-sm text-muted">{{ r.code }} · {{ roomTypeName(r.roomTypeId) }}</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-4 text-sm">
          <div>
            <p class="text-xs text-muted">{{ (kind === 'arrival' ? 'booking.checkOut' : 'booking.checkIn') | transloco }}</p>
            <p class="font-medium text-heading">{{ dateOf(kind === 'arrival' ? r.checkOut : r.checkIn) }}</p>
          </div>
          <div>
            <p class="text-xs text-muted">{{ 'reservations.room' | transloco }}</p>
            <p class="font-medium text-heading">{{ roomNumber(r.roomId) || ('reservations.unassigned' | transloco) }}</p>
          </div>
          @if (kind === 'departure') {
            <div>
              <p class="text-xs text-muted">{{ 'reservations.balance' | transloco }}</p>
              <p [class]="'font-medium ' + ((r.total - r.paid) > 0 ? 'text-error-600' : 'text-success-600')">{{ currency(r.total - r.paid) }}</p>
            </div>
          }
          @if (kind === 'arrival') {
            <button
              type="button"
              (click)="openAssign(r)"
              [disabled]="r.status === 'checkin'"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <app-icon name="log-in" [size]="16" /> {{ (r.status === 'checkin' ? 'checkin.done' : 'checkin.doCheckIn') | transloco }}
            </button>
          } @else {
            <button
              type="button"
              (click)="closing.set(r)"
              [disabled]="r.status === 'checkout'"
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:border-brand-300 disabled:opacity-50"
            >
              <app-icon name="logout" [size]="16" /> {{ (r.status === 'checkout' ? 'checkin.done' : 'checkin.doCheckOut') | transloco }}
            </button>
          }
        </div>
      </div>
    </ng-template>

    <!-- Check-in: assign room -->
    <app-modal-base
      [open]="assigning() !== null"
      [title]="'checkin.assignRoom' | transloco"
      [subtitle]="assigning() ? assigning()!.code + ' · ' + roomTypeName(assigning()!.roomTypeId) : ''"
      size="sm"
      (closed)="assigning.set(null)"
    >
      @if (freeRooms().length === 0) {
        <p class="text-sm text-muted">{{ 'checkin.noFreeRooms' | transloco }}</p>
      } @else {
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'checkin.selectRoom' | transloco }}</label>
          <select
            [ngModel]="roomChoice()"
            (ngModelChange)="roomChoice.set(+$event)"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
          >
            @for (rm of freeRooms(); track rm.id) {
              <option [value]="rm.id" class="bg-white dark:bg-gray-dark">{{ ('roomMap.floor' | transloco: { floor: rm.floor }) }} · {{ rm.number }}</option>
            }
          </select>
        </div>
      }
      <div class="mt-5 flex items-center justify-end gap-2">
        <button type="button" (click)="assigning.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{{ 'common.cancel' | transloco }}</button>
        <button type="button" (click)="confirmCheckIn()" [disabled]="!roomChoice()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50">{{ 'checkin.confirm' | transloco }}</button>
      </div>
    </app-modal-base>

    <!-- Check-out: close account -->
    <app-modal-base
      [open]="closing() !== null"
      [title]="'checkin.closeAccount' | transloco"
      [subtitle]="closing() ? closing()!.code + ' · ' + guestName(closing()!.guestId) : ''"
      size="sm"
      (closed)="closing.set(null)"
    >
      @if (closing(); as c) {
        <div class="space-y-1.5 text-sm">
          <div class="flex justify-between"><span class="text-muted">{{ 'reservations.columns.total' | transloco }}</span><span class="text-heading">{{ currency(c.total) }}</span></div>
          <div class="flex justify-between"><span class="text-muted">{{ 'reservations.paid' | transloco }}</span><span class="text-success-600">{{ currency(c.paid) }}</span></div>
          <div class="flex justify-between border-t border-themed pt-1.5 font-semibold"><span class="text-heading">{{ 'reservations.balance' | transloco }}</span><span class="text-heading">{{ currency(c.total - c.paid) }}</span></div>
          <p class="pt-2 text-xs text-muted">{{ 'checkin.closeHint' | transloco }}</p>
        </div>
      }
      <div class="mt-5 flex items-center justify-end gap-2">
        <button type="button" (click)="closing.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{{ 'common.cancel' | transloco }}</button>
        <button type="button" (click)="confirmCheckOut()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ 'checkin.confirmCheckOut' | transloco }}</button>
      </div>
    </app-modal-base>
  `,
})
export class CheckinPageComponent {
  private pms = inject(PmsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  protected tab = signal(0);
  protected assigning = signal<Reservation | null>(null);
  protected closing = signal<Reservation | null>(null);
  protected roomChoice = signal(0);

  protected readonly arrivals = computed(() => arrivalsToday(this.pms.reservations(), TODAY));
  protected readonly departures = computed(() => departuresToday(this.pms.reservations(), TODAY));

  protected readonly tabs = computed<TabItem[]>(() => {
    this.langSvc.lang();
    return [
      { label: `${this.transloco.translate('checkin.arrivals')} (${this.arrivals().length})`, icon: 'log-in' },
      { label: `${this.transloco.translate('checkin.departures')} (${this.departures().length})`, icon: 'logout' },
    ];
  });

  protected readonly freeRooms = computed(() => {
    const a = this.assigning();
    if (!a) return [];
    return this.pms.rooms().filter((rm) => rm.roomTypeId === a.roomTypeId && (rm.status === 'livre' || rm.id === a.roomId));
  });

  protected openAssign(r: Reservation): void {
    const free = this.pms.rooms().find((rm) => rm.roomTypeId === r.roomTypeId && rm.status === 'livre');
    const anyFree = this.pms.rooms().find((rm) => rm.status === 'livre');
    this.roomChoice.set(r.roomId ?? free?.id ?? anyFree?.id ?? this.pms.rooms()[0].id);
    this.assigning.set(r);
  }

  protected confirmCheckIn(): void {
    const a = this.assigning();
    if (!a) return;
    this.pms.checkIn(a.id, this.roomChoice());
    this.ui.notifySuccess(this.transloco.translate('checkin.checkedIn', { code: a.code }));
    this.assigning.set(null);
  }

  protected confirmCheckOut(): void {
    const c = this.closing();
    if (!c) return;
    this.pms.checkOut(c.id);
    this.ui.notifySuccess(this.transloco.translate('checkin.checkedOut', { code: c.code }));
    this.closing.set(null);
  }

  protected guestName = (id: number) => guestById(this.pms.guests(), id)?.name ?? '';
  protected guestTier = (id: number) => guestById(this.pms.guests(), id)?.tier;
  protected roomTypeName = (id: number) => roomTypeById(this.pms.roomTypes(), id)?.name ?? '';
  protected roomNumber = (id: number | null) => roomById(this.pms.rooms(), id)?.number ?? '';
  protected dateOf = (iso: string) => formatDate(iso, this.langSvc.lang());
  protected currency = (v: number) => formatCurrency(v, this.langSvc.lang());
}
