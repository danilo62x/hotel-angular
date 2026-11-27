import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { formatCurrency, formatWeekday } from '@app/core/lib/format';
import type { RateEntry } from '@app/core/data/types';

/**
 * A compact month-style availability strip for the public room detail page:
 * shows nightly rate per day, dims closed/sold-out nights, highlights the
 * selected stay window.
 */
@Component({
  selector: 'app-availability-calendar',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <div class="grid grid-cols-7 gap-2">
        @for (e of entries(); track e.date) {
          @let inStay = isInStay(e.date);
          @let disabled = e.closed || e.available === 0;
          <button
            type="button"
            [disabled]="disabled"
            (click)="picked.emit(e.date)"
            [class]="
              'flex flex-col items-center rounded-lg border px-1 py-2 text-center transition ' +
              (disabled
                ? 'cursor-not-allowed border-themed opacity-40'
                : inStay
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'border-themed hover:border-brand-300')
            "
          >
            <span [class]="'text-[10px] ' + (inStay ? 'text-white/80' : 'text-muted')">{{ weekday(e.date) }}</span>
            <span [class]="'text-sm font-semibold ' + (inStay ? 'text-white' : 'text-heading')">{{ dayOf(e.date) }}</span>
            <span [class]="'text-[10px] ' + (inStay ? 'text-white/90' : 'text-muted')">
              {{ disabled ? '—' : rate(e.rate) }}
            </span>
          </button>
        }
      </div>
      <div class="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-brand-500"></span> {{ 'rates.selected' | transloco }}</span>
        <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-gray-600"></span> {{ 'rates.unavailable' | transloco }}</span>
      </div>
    </div>
  `,
})
export class AvailabilityCalendarComponent {
  readonly entries = input.required<RateEntry[]>();
  readonly lang = input.required<string>();
  readonly selectedCheckIn = input<string | undefined>(undefined);
  readonly selectedCheckOut = input<string | undefined>(undefined);
  readonly picked = output<string>();

  protected isInStay(date: string): boolean {
    const ci = this.selectedCheckIn();
    const co = this.selectedCheckOut();
    return !!ci && !!co && date >= ci && date < co;
  }

  protected weekday = (d: string) => formatWeekday(d, this.lang());
  protected rate = (r: number) => formatCurrency(r, this.lang());
  protected dayOf = (d: string) => new Date(d + 'T00:00:00').getDate();
}
