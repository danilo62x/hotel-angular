import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from './icon-base.component';

export interface TabItem {
  label: string;
  icon?: string;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">
      @for (tab of tabs(); track tab.label; let i = $index) {
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="value() === i"
          (click)="changed.emit(i)"
          [class]="
            '-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ' +
            (value() === i
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700')
          "
        >
          @if (tab.icon) { <app-icon [name]="tab.icon" [size]="16" /> }
          {{ tab.label }}
        </button>
      }
    </div>
  `,
})
export class TabsComponent {
  readonly tabs = input.required<TabItem[]>();
  readonly value = input.required<number>();
  readonly changed = output<number>();
}
