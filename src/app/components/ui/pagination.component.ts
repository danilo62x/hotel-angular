import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from './icon-base.component';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pageCount() > 1) {
      <nav class="flex items-center justify-center gap-1" aria-label="Pagination">
        <button
          type="button"
          (click)="onPage.emit(page() - 1)"
          [disabled]="page() <= 1"
          class="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body disabled:opacity-40"
          [attr.aria-label]="'common.previous' | transloco"
        >
          <app-icon name="chevron-left" [size]="16" />
        </button>
        @for (it of items(); track $index) {
          @if (it === '…') {
            <span class="px-2 text-sm text-muted">…</span>
          } @else {
            <button
              type="button"
              (click)="onPage.emit($any(it))"
              [class]="
                'h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ' +
                (it === page() ? 'bg-brand-500 text-white' : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ it }}
            </button>
          }
        }
        <button
          type="button"
          (click)="onPage.emit(page() + 1)"
          [disabled]="page() >= pageCount()"
          class="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body disabled:opacity-40"
          [attr.aria-label]="'common.next' | transloco"
        >
          <app-icon name="chevron-right" [size]="16" />
        </button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly pageCount = input.required<number>();
  readonly onPage = output<number>();

  readonly items = computed<(number | '…')[]>(() => {
    const pc = this.pageCount();
    const p = this.page();
    const pages = Array.from({ length: pc }, (_, i) => i + 1).filter(
      (n) => n === 1 || n === pc || Math.abs(n - p) <= 1
    );
    const out: (number | '…')[] = [];
    let prev = 0;
    for (const n of pages) {
      if (prev && n - prev > 1) out.push('…');
      out.push(n);
      prev = n;
    }
    return out;
  });
}
