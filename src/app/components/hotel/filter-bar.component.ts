import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

export interface SelectFilter {
  value: string;
  options: { value: string; label: string }[];
}

/** A compact filter toolbar: search + select dropdowns + optional clear. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-wrap items-center gap-3 rounded-xl border p-3">
      @if (searchable()) {
        <div class="relative min-w-[200px] flex-1">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="searchValue()"
            (ngModelChange)="searchChange.emit($event)"
            [placeholder]="searchPlaceholder() || ('common.search' | transloco)"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
      }
      @for (s of selects(); track $index; let i = $index) {
        <select
          [ngModel]="s.value"
          (ngModelChange)="selectChange.emit({ index: i, value: $event })"
          class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
        >
          @for (o of s.options; track o.value) {
            <option [value]="o.value" class="bg-white dark:bg-gray-dark">{{ o.label }}</option>
          }
        </select>
      }
      <ng-content />
      @if (clearable()) {
        <button
          type="button"
          (click)="cleared.emit()"
          class="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-brand-600"
        >
          <app-icon name="x" [size]="14" /> {{ 'common.clearFilters' | transloco }}
        </button>
      }
    </div>
  `,
})
export class FilterBarComponent {
  readonly searchable = input(true);
  readonly searchValue = input('');
  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly selects = input<SelectFilter[]>([]);
  readonly clearable = input(true);

  readonly searchChange = output<string>();
  readonly selectChange = output<{ index: number; value: string }>();
  readonly cleared = output<void>();
}
