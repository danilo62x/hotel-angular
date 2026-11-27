import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BookingService } from '@app/core/services/booking.service';
import { nights, todayISO } from '@app/core/lib/format';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-booking-widget',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="wrapClass()">
      <label class="block">
        <span class="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <app-icon name="calendar" [size]="14" /> {{ 'booking.checkIn' | transloco }}
        </span>
        <input
          type="date"
          [min]="today"
          [ngModel]="booking.checkIn()"
          (ngModelChange)="handleCheckIn($event)"
          [class]="fieldCls"
        />
      </label>
      <label class="block">
        <span class="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <app-icon name="calendar" [size]="14" /> {{ 'booking.checkOut' | transloco }}
        </span>
        <input
          type="date"
          [min]="booking.checkIn()"
          [ngModel]="booking.checkOut()"
          (ngModelChange)="handleCheckOut($event)"
          [class]="fieldCls"
        />
      </label>
      <label class="block">
        <span class="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
          <app-icon name="users" [size]="14" /> {{ 'booking.guests' | transloco }}
        </span>
        <select [ngModel]="booking.guests()" (ngModelChange)="booking.setGuests(+$event)" [class]="fieldCls">
          @for (g of guestOptions; track g) {
            <option [value]="g" class="bg-white dark:bg-gray-dark">{{ guestLabel(g) }}</option>
          }
        </select>
      </label>
      <button
        type="button"
        (click)="submitted.emit()"
        class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <app-icon name="search" [size]="16" />
        {{ submitLabel() || ('booking.search' | transloco) }}
      </button>
      @if (variant() === 'stacked') {
        <p class="text-center text-xs text-muted">{{ nightsLabel() }}</p>
      }
    </div>
  `,
})
export class BookingWidgetComponent {
  protected booking = inject(BookingService);
  private transloco = inject(TranslocoService);

  /** layout: inline row (home hero) or stacked (sidebar on detail page) */
  readonly variant = input<'row' | 'stacked'>('row');
  readonly submitLabel = input<string | undefined>(undefined);
  readonly submitted = output<void>();

  protected readonly today = todayISO();
  protected readonly guestOptions = [1, 2, 3, 4, 5, 6];
  protected readonly fieldCls =
    'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body';

  protected readonly wrapClass = computed(() =>
    this.variant() === 'row'
      ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end'
      : 'space-y-3'
  );

  protected readonly nightsLabel = computed(() => {
    const n = nights(this.booking.checkIn(), this.booking.checkOut());
    const key = n === 1 ? 'booking.nights' : 'booking.nights_plural';
    return this.transloco.translate(key, { count: n });
  });

  protected guestLabel(g: number): string {
    const key = g === 1 ? 'booking.guestCount' : 'booking.guestCount_plural';
    return this.transloco.translate(key, { count: g });
  }

  protected handleCheckIn(v: string): void {
    const co =
      v >= this.booking.checkOut()
        ? new Date(new Date(v).getTime() + 86400000).toISOString().slice(0, 10)
        : this.booking.checkOut();
    this.booking.setDates(v, co);
  }

  protected handleCheckOut(v: string): void {
    if (v > this.booking.checkIn()) this.booking.setDates(this.booking.checkIn(), v);
  }
}
