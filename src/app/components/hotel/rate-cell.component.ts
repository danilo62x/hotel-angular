import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { formatCurrency } from '@app/core/lib/format';
import type { RateEntry } from '@app/core/data/types';

/** A single editable rate/availability cell in the rate calendar grid. */
@Component({
  selector: 'app-rate-cell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="picked.emit(entry())" [class]="base + ' ' + tone()">
      <span class="font-semibold text-heading">{{ rateLabel() }}</span>
      @if (entry().closed) {
        <span class="font-medium">—</span>
      } @else {
        <span class="text-muted">{{ entry().available }}</span>
      }
    </button>
  `,
})
export class RateCellComponent {
  readonly entry = input.required<RateEntry>();
  readonly lang = input.required<string>();
  readonly picked = output<RateEntry>();

  protected readonly base =
    'flex w-full flex-col items-center gap-0.5 rounded-lg border px-2 py-2 text-center text-xs transition';

  protected readonly rateLabel = computed(() => formatCurrency(this.entry().rate, this.lang()));
  protected readonly tone = computed(() => {
    const e = this.entry();
    return e.closed
      ? 'border-error-200 bg-error-50 text-error-600 dark:border-error-500/30 dark:bg-error-500/10'
      : e.available === 0
        ? 'border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10'
        : 'border-themed hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5';
  });
}
