import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { UiService } from '@app/core/services/ui.service';
import { LangService } from '@app/core/services/lang.service';
import { filterReservations, guestById, roomTypeById } from '@app/core/data/query';
import { formatCurrency, formatDate, todayISO, addDays } from '@app/core/lib/format';
import type { Channel, Reservation, ReservationStatus } from '@app/core/data/types';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { ModalBaseComponent } from '@app/components/ui/modal-base.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { FilterBarComponent } from '@app/components/hotel/filter-bar.component';
import { ReservationDrawerComponent } from '@app/components/hotel/reservation-drawer.component';
import { ReservationStatusPillComponent } from '@app/components/hotel/status-pill.component';

const STATUSES: ReservationStatus[] = ['confirmada', 'checkin', 'checkout', 'cancelada', 'noshow'];
const CHANNELS: Channel[] = ['direto', 'booking', 'expedia', 'airbnb'];

@Component({
  selector: 'app-reservations-page',
  standalone: true,
  imports: [
    FormsModule, TranslocoModule, PageHeaderComponent, DataTableComponent, ModalBaseComponent,
    IconComponent, FilterBarComponent, ReservationDrawerComponent, ReservationStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'reservations.title' | transloco" [subtitle]="'reservations.subtitle' | transloco">
      <button
        type="button"
        (click)="createOpen.set(true)"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <app-icon name="plus" [size]="16" /> {{ 'reservations.new' | transloco }}
      </button>
    </app-page-header>

    <div class="mb-4">
      <app-filter-bar
        [searchValue]="pms.filters().query ?? ''"
        [searchPlaceholder]="'reservations.searchPlaceholder' | transloco"
        [selects]="selects()"
        (searchChange)="pms.setFilters({ query: $event })"
        (selectChange)="onSelect($event)"
        (cleared)="pms.resetFilters()"
      />
    </div>

    @if (columns().length) {
      <app-data-table [columns]="columns()" [data]="filtered()" [searchable]="false" [pageSize]="8" />
    }

    <app-reservation-drawer [reservation]="selected()" (closed)="selected.set(null)" />

    <app-modal-base
      [open]="createOpen()"
      [title]="'reservations.newTitle' | transloco"
      size="md"
      (closed)="createOpen.set(false)"
    >
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'reservations.guest' | transloco }}</label>
          <select [class]="selectCls" [ngModel]="draftGuestId()" (ngModelChange)="draftGuestId.set(+$event)">
            @for (g of pms.guests(); track g.id) {
              <option [value]="g.id" class="bg-white dark:bg-gray-dark">{{ g.name }}</option>
            }
          </select>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'reservations.roomType' | transloco }}</label>
          <select [class]="selectCls" [ngModel]="draftRoomTypeId()" (ngModelChange)="draftRoomTypeId.set(+$event)">
            @for (rt of pms.roomTypes(); track rt.id) {
              <option [value]="rt.id" class="bg-white dark:bg-gray-dark">{{ rt.name }}</option>
            }
          </select>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'booking.checkIn' | transloco }}</label>
            <input type="date" [class]="selectCls" [ngModel]="draftCheckIn()" (ngModelChange)="draftCheckIn.set($event)" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'booking.checkOut' | transloco }}</label>
            <input type="date" [class]="selectCls" [ngModel]="draftCheckOut()" (ngModelChange)="draftCheckOut.set($event)" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'booking.guests' | transloco }}</label>
            <input type="number" min="1" max="6" [class]="selectCls" [ngModel]="draftGuests()" (ngModelChange)="draftGuests.set(+$event)" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'reservations.channel' | transloco }}</label>
            <select [class]="selectCls" [ngModel]="draftChannel()" (ngModelChange)="draftChannel.set($event)">
              @for (c of channels; track c) {
                <option [value]="c" class="bg-white dark:bg-gray-dark">{{ 'channels.' + c | transloco }}</option>
              }
            </select>
          </div>
        </div>
      </div>
      <div class="mt-5 flex items-center justify-end gap-2">
        <button type="button" (click)="createOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
          {{ 'common.cancel' | transloco }}
        </button>
        <button type="button" (click)="handleCreate()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ 'reservations.create' | transloco }}
        </button>
      </div>
    </app-modal-base>

    <!-- cell templates -->
    <ng-template #codeCell let-r><span class="font-medium text-heading">{{ r.code }}</span></ng-template>
    <ng-template #guestCell let-r><span class="text-body">{{ guestName(r.guestId) }}</span></ng-template>
    <ng-template #roomTypeCell let-r><span class="text-muted">{{ roomTypeName(r.roomTypeId) }}</span></ng-template>
    <ng-template #checkInCell let-r><span class="text-muted">{{ dateOf(r.checkIn) }}</span></ng-template>
    <ng-template #channelCell let-r><span class="text-muted">{{ 'channels.' + r.channel | transloco }}</span></ng-template>
    <ng-template #totalCell let-r><span class="font-medium text-heading">{{ currency(r.total) }}</span></ng-template>
    <ng-template #statusCell let-r><app-reservation-status-pill [status]="r.status" /></ng-template>
    <ng-template #actionsCell let-r>
      <button
        type="button"
        (click)="selected.set(r)"
        class="rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body hover:border-brand-300"
      >
        {{ 'common.viewDetails' | transloco }}
      </button>
    </ng-template>
  `,
})
export class ReservationsPageComponent implements AfterViewInit {
  protected pms = inject(PmsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  protected readonly channels = CHANNELS;
  protected readonly selectCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body';

  protected selected = signal<Reservation | null>(null);
  protected createOpen = signal(false);

  protected draftGuestId = signal(this.pms.guests()[0]?.id ?? 0);
  protected draftRoomTypeId = signal(this.pms.roomTypes()[0]?.id ?? 0);
  protected draftCheckIn = signal(todayISO());
  protected draftCheckOut = signal(addDays(todayISO(), 2));
  protected draftGuests = signal(2);
  protected draftChannel = signal<Channel>('direto');

  private codeCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('codeCell');
  private guestCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('guestCell');
  private roomTypeCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('roomTypeCell');
  private checkInCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('checkInCell');
  private channelCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('channelCell');
  private totalCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('totalCell');
  private statusCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('statusCell');
  private actionsCell = viewChild.required<TemplateRef<{ $implicit: Reservation }>>('actionsCell');
  private ready = signal(false);

  protected readonly filtered = computed(() =>
    filterReservations(this.pms.reservations(), this.pms.guests(), this.pms.filters())
  );

  protected readonly selects = computed(() => {
    this.langSvc.lang();
    const f = this.pms.filters();
    return [
      {
        value: f.status ?? '',
        options: [
          { value: '', label: this.transloco.translate('reservations.allStatuses') },
          ...STATUSES.map((s) => ({ value: s, label: this.transloco.translate('reservationStatuses.' + s) })),
        ],
      },
      {
        value: f.channel ?? '',
        options: [
          { value: '', label: this.transloco.translate('reservations.allChannels') },
          ...CHANNELS.map((c) => ({ value: c, label: this.transloco.translate('channels.' + c) })),
        ],
      },
    ];
  });

  protected readonly columns = computed<DataColumn<Reservation>[]>(() => {
    if (!this.ready()) return [];
    this.langSvc.lang();
    return [
      { key: 'code', header: this.transloco.translate('reservations.columns.code'), cell: this.codeCell() },
      { key: 'guest', header: this.transloco.translate('reservations.columns.guest'), accessor: (r) => this.guestName(r.guestId), cell: this.guestCell() },
      { key: 'roomType', header: this.transloco.translate('reservations.columns.roomType'), accessor: (r) => this.roomTypeName(r.roomTypeId), cell: this.roomTypeCell() },
      { key: 'checkIn', header: this.transloco.translate('reservations.columns.checkIn'), cell: this.checkInCell() },
      { key: 'channel', header: this.transloco.translate('reservations.columns.channel'), cell: this.channelCell() },
      { key: 'total', header: this.transloco.translate('reservations.columns.total'), cell: this.totalCell() },
      { key: 'status', header: this.transloco.translate('reservations.columns.status'), cell: this.statusCell() },
      { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
    ];
  });

  ngAfterViewInit(): void {
    this.ready.set(true);
  }

  protected onSelect(e: { index: number; value: string }): void {
    if (e.index === 0) this.pms.setFilters({ status: e.value as ReservationStatus | '' });
    else this.pms.setFilters({ channel: e.value as Channel | '' });
  }

  protected handleCreate(): void {
    this.pms.createReservation({
      guestId: this.draftGuestId(),
      roomTypeId: this.draftRoomTypeId(),
      checkIn: this.draftCheckIn(),
      checkOut: this.draftCheckOut(),
      guests: this.draftGuests(),
      channel: this.draftChannel(),
    });
    this.createOpen.set(false);
    this.ui.notifySuccess(this.transloco.translate('reservations.created'));
  }

  protected guestName = (id: number) => guestById(this.pms.guests(), id)?.name ?? '';
  protected roomTypeName = (id: number) => roomTypeById(this.pms.roomTypes(), id)?.name ?? '';
  protected dateOf = (iso: string) => formatDate(iso, this.langSvc.lang());
  protected currency = (v: number) => formatCurrency(v, this.langSvc.lang());
}
