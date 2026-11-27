import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="cls()" [style.width]="w()" [style.height]="h()"></div>`,
})
export class SkeletonComponent {
  readonly variant = input<'line' | 'circle' | 'rect'>('line');
  readonly width = input<string | number | undefined>(undefined);
  readonly height = input<string | number | undefined>(undefined);
  readonly klass = input<string>('', { alias: 'class' });

  readonly w = computed(() => {
    const v = this.width();
    return v == null ? null : typeof v === 'number' ? `${v}px` : v;
  });
  readonly h = computed(() => {
    const v = this.height();
    return v == null ? null : typeof v === 'number' ? `${v}px` : v;
  });

  readonly cls = computed(() => {
    const base = 'animate-pulse bg-gray-200 dark:bg-gray-700';
    const shape =
      this.variant() === 'circle' ? 'rounded-full' : this.variant() === 'rect' ? 'rounded-xl' : 'rounded-md';
    const defaults =
      this.variant() === 'circle' ? 'h-10 w-10' : this.variant() === 'rect' ? 'h-24 w-full' : 'h-3.5 w-full';
    const hasDims = this.width() != null || this.height() != null;
    return `${base} ${shape} ${hasDims ? '' : defaults} ${this.klass()}`;
  });
}
