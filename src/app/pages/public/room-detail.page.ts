import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { BookingService } from '@app/core/services/booking.service';
import { LangService } from '@app/core/services/lang.service';
import { roomTypeBySlug, ratesForType, quoteStay, isAvailable } from '@app/core/data/query';
import { formatCurrency, nights, addDays } from '@app/core/lib/format';
import { RoomGalleryComponent } from '@app/components/hotel/room-gallery.component';
import { BookingWidgetComponent } from '@app/components/hotel/booking-widget.component';
import { AvailabilityCalendarComponent } from '@app/components/hotel/availability-calendar.component';
import { RoomTypeCardComponent } from '@app/components/hotel/room-type-card.component';
import { BreadcrumbComponent } from '@app/components/ui/breadcrumb.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

const AMENITY_ICON: Record<string, string> = {
  wifi: 'wifi', ac: 'snowflake', tv: 'tv', minibar: 'coffee', safe: 'lock', balcony: 'maximize',
  bathtub: 'wave', seaView: 'wave', cityView: 'building', workspace: 'briefcase', coffee: 'coffee',
  jacuzzi: 'wave', livingRoom: 'home', kitchenette: 'coffee', sofaBed: 'bed',
};

type Step = 'dates' | 'details' | 'done';

@Component({
  selector: 'app-room-detail-page',
  standalone: true,
  imports: [
    FormsModule, RouterLink, TranslocoModule, RoomGalleryComponent, BookingWidgetComponent,
    AvailabilityCalendarComponent, RoomTypeCardComponent, BreadcrumbComponent, IconComponent, EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (rt(); as room) {
      <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div class="mb-5">
          <app-breadcrumb [items]="crumbs()" />
        </div>

        <app-room-gallery [slug]="room.slug" [count]="room.photos" [alt]="room.name" />

        <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <!-- Main -->
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <h1 class="text-2xl font-bold text-heading">{{ room.name }}</h1>
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span class="inline-flex items-center gap-1.5"><app-icon name="users" [size]="16" /> {{ capacityLabel() }}</span>
              <span class="inline-flex items-center gap-1.5"><app-icon name="bed" [size]="16" /> {{ 'beds.' + room.bed | transloco }}</span>
              <span class="inline-flex items-center gap-1.5"><app-icon name="maximize" [size]="16" /> {{ room.size }} m²</span>
            </div>

            <div class="mt-6">
              <h2 class="text-lg font-semibold text-heading">{{ 'detail.description' | transloco }}</h2>
              <p class="mt-2 text-body">{{ room.description }}</p>
            </div>

            <div class="mt-8">
              <h2 class="text-lg font-semibold text-heading">{{ 'detail.amenities' | transloco }}</h2>
              <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                @for (a of room.amenities; track a) {
                  <div class="flex items-center gap-2.5 rounded-lg border border-themed p-3 text-sm text-body">
                    <app-icon [name]="amenityIcon(a)" [size]="18" class="text-brand-500" />
                    {{ 'amenities.' + a | transloco }}
                  </div>
                }
              </div>
            </div>

            <div class="mt-8">
              <h2 class="text-lg font-semibold text-heading">{{ 'detail.availability' | transloco }}</h2>
              <p class="mt-1 text-sm text-muted">{{ 'detail.availabilityHint' | transloco }}</p>
              <div class="mt-4 rounded-2xl border border-themed surface-card p-5">
                <app-availability-calendar
                  [entries]="span()"
                  [lang]="lang()"
                  [selectedCheckIn]="booking.checkIn()"
                  [selectedCheckOut]="booking.checkOut()"
                  (picked)="onPick($event)"
                />
              </div>
            </div>
          </div>

          <!-- Booking sidebar -->
          <aside class="lg:sticky lg:top-24 lg:self-start">
            <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm">
              <div class="flex items-baseline justify-between">
                <p class="text-2xl font-bold text-heading">
                  {{ baseRateLabel() }}
                  <span class="text-sm font-normal text-muted"> {{ 'common.perNight' | transloco }}</span>
                </p>
              </div>

              @if (step() === 'dates') {
                <div class="mt-4 space-y-4">
                  <app-booking-widget variant="stacked" />
                  <div class="rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900">
                    <div class="flex justify-between text-muted">
                      <span>{{ baseRateLabel() }} × {{ nightsLabel() }}</span>
                      <span class="text-heading">{{ totalLabel() }}</span>
                    </div>
                    <div class="mt-2 flex justify-between border-t border-themed pt-2 font-semibold">
                      <span class="text-heading">{{ 'detail.total' | transloco }}</span>
                      <span class="text-heading">{{ totalLabel() }}</span>
                    </div>
                  </div>
                  @if (!available()) {
                    <p class="rounded-lg bg-warning-50 px-3 py-2 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500">
                      {{ 'detail.notAvailable' | transloco }}
                    </p>
                  }
                  <button
                    type="button"
                    [disabled]="!available() || nightsCount() < 1"
                    (click)="step.set('details')"
                    class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
                  >
                    {{ 'detail.book' | transloco }}
                  </button>
                </div>
              }

              @if (step() === 'details') {
                <div class="mt-4 space-y-3">
                  <p class="text-sm font-medium text-heading">{{ 'detail.guestDetails' | transloco }}</p>
                  <input [class]="inputCls" [placeholder]="'detail.fullName' | transloco" [ngModel]="formName()" (ngModelChange)="formName.set($event)" />
                  <input [class]="inputCls" type="email" [placeholder]="'detail.email' | transloco" [ngModel]="formEmail()" (ngModelChange)="formEmail.set($event)" />
                  <input [class]="inputCls" [placeholder]="'detail.phone' | transloco" [ngModel]="formPhone()" (ngModelChange)="formPhone.set($event)" />
                  <input [class]="inputCls" [placeholder]="'detail.document' | transloco" [ngModel]="formDocument()" (ngModelChange)="formDocument.set($event)" />
                  <div class="rounded-xl bg-gray-50 p-3 text-sm dark:bg-gray-900">
                    <div class="flex justify-between font-semibold"><span class="text-heading">{{ 'detail.total' | transloco }}</span><span class="text-heading">{{ totalLabel() }}</span></div>
                  </div>
                  <div class="flex gap-2">
                    <button type="button" (click)="step.set('dates')" class="flex h-11 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">
                      {{ 'common.back' | transloco }}
                    </button>
                    <button
                      type="button"
                      [disabled]="!formName() || !formEmail()"
                      (click)="confirm(room.id)"
                      class="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {{ 'detail.confirm' | transloco }}
                    </button>
                  </div>
                </div>
              }

              @if (step() === 'done' && confirmationCode()) {
                <div class="mt-4 flex flex-col items-center py-4 text-center">
                  <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
                    <app-icon name="check-circle" [size]="28" />
                  </span>
                  <p class="mt-4 font-semibold text-heading">{{ 'detail.confirmed' | transloco }}</p>
                  <p class="mt-1 text-sm text-muted">{{ 'detail.confirmedDesc' | transloco }}</p>
                  <p class="mt-3 rounded-lg bg-gray-50 px-4 py-2 text-sm font-bold text-brand-600 dark:bg-gray-900">{{ confirmationCode() }}</p>
                  <div class="mt-4 w-full space-y-1.5 rounded-xl border border-themed p-3 text-left text-sm">
                    <div class="flex justify-between"><span class="text-muted">{{ room.name }}</span></div>
                    <div class="flex justify-between"><span class="text-muted">{{ 'booking.checkIn' | transloco }}</span><span class="text-heading">{{ booking.checkIn() }}</span></div>
                    <div class="flex justify-between"><span class="text-muted">{{ 'booking.checkOut' | transloco }}</span><span class="text-heading">{{ booking.checkOut() }}</span></div>
                    <div class="flex justify-between border-t border-themed pt-1.5 font-semibold"><span class="text-heading">{{ 'detail.total' | transloco }}</span><span class="text-heading">{{ totalLabel() }}</span></div>
                  </div>
                  <a routerLink="/quartos" class="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700">
                    {{ 'detail.backToRooms' | transloco }}
                  </a>
                </div>
              }
            </div>
          </aside>
        </div>

        <!-- Similar -->
        <div class="mt-14">
          <h2 class="mb-6 text-lg font-semibold text-heading">{{ 'detail.similar' | transloco }}</h2>
          <div class="grid gap-6 md:grid-cols-3">
            @for (r of similar(); track r.id) {
              <app-room-type-card [roomType]="r" />
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="mx-auto max-w-3xl px-4 py-20">
        <app-empty-state icon="bed" [title]="'detail.notFound' | transloco" [description]="'detail.notFoundDesc' | transloco">
          <a routerLink="/quartos" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
            <app-icon name="arrow-left" [size]="16" /> {{ 'detail.backToRooms' | transloco }}
          </a>
        </app-empty-state>
      </div>
    }
  `,
})
export class RoomDetailPageComponent {
  private pms = inject(PmsService);
  protected booking = inject(BookingService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  readonly slug = input<string>();

  protected step = signal<Step>('dates');
  protected formName = signal('');
  protected formEmail = signal('');
  protected formPhone = signal('');
  protected formDocument = signal('');
  protected confirmationCode = signal<string | null>(null);

  protected readonly inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body';

  protected readonly rt = computed(() => {
    const s = this.slug();
    return s ? roomTypeBySlug(this.pms.roomTypes(), s) : undefined;
  });

  protected readonly lang = computed(() => this.langSvc.lang());
  protected readonly span = computed(() => {
    const room = this.rt();
    return room ? ratesForType(this.pms.rates(), room.id, undefined, undefined).slice(0, 14) : [];
  });
  protected readonly nightsCount = computed(() => nights(this.booking.checkIn(), this.booking.checkOut()));
  protected readonly total = computed(() => {
    const room = this.rt();
    return room ? quoteStay(this.pms.rates(), room.id, this.booking.checkIn(), this.booking.checkOut(), room.baseRate) : 0;
  });
  protected readonly available = computed(() => {
    const room = this.rt();
    return room ? isAvailable(this.pms.rates(), room.id, this.booking.checkIn(), this.booking.checkOut()) : false;
  });
  protected readonly similar = computed(() => {
    const room = this.rt();
    return room ? this.pms.roomTypes().filter((r) => r.id !== room.id).slice(0, 3) : [];
  });

  protected readonly crumbs = computed(() => [
    { label: this.transloco.translate('nav.home'), href: '/', icon: 'home' },
    { label: this.transloco.translate('nav.rooms'), href: '/quartos' },
    { label: this.rt()?.name ?? '' },
  ]);

  protected readonly baseRateLabel = computed(() => formatCurrency(this.rt()?.baseRate ?? 0, this.lang()));
  protected readonly totalLabel = computed(() => formatCurrency(this.total(), this.lang()));
  protected readonly capacityLabel = computed(() => {
    const c = this.rt()?.capacity ?? 0;
    const key = c === 1 ? 'booking.guestCount' : 'booking.guestCount_plural';
    return this.transloco.translate(key, { count: c });
  });
  protected readonly nightsLabel = computed(() => {
    const n = this.nightsCount();
    const key = n === 1 ? 'booking.nights' : 'booking.nights_plural';
    return this.transloco.translate(key, { count: n });
  });

  protected amenityIcon = (a: string) => AMENITY_ICON[a] ?? 'check';

  protected onPick(date: string): void {
    this.booking.setDates(date, addDays(date, Math.max(1, this.nightsCount())));
  }

  protected confirm(roomTypeId: number): void {
    const guest = this.pms.addGuest({
      name: this.formName(),
      email: this.formEmail(),
      phone: this.formPhone(),
      document: this.formDocument(),
      country: 'BR',
      tier: 'bronze',
      notes: '',
    });
    const res = this.pms.createReservation({
      guestId: guest.id,
      roomTypeId,
      checkIn: this.booking.checkIn(),
      checkOut: this.booking.checkOut(),
      guests: this.booking.guests(),
      channel: 'direto',
      notes: this.transloco.translate('detail.bookedOnline'),
    });
    this.confirmationCode.set(res.code);
    this.step.set('done');
  }
}
