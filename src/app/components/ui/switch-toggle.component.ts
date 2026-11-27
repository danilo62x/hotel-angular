import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-switch-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      role="switch"
      [attr.aria-checked]="checked()"
      [disabled]="disabled()"
      (click)="onClick()"
      [class]="
        'relative inline-flex shrink-0 items-center rounded-full transition ' +
        sizeClass() +
        (checked() ? ' bg-brand-500' : ' bg-gray-200 dark:bg-gray-700') +
        (disabled() ? ' cursor-not-allowed opacity-50' : '')
      "
    >
      <span
        [class]="
          'inline-block transform rounded-full bg-white shadow-theme-xs transition ' +
          thumbSize() +
          (checked() ? ' ' + activeTranslate() : ' translate-x-1')
        "
      ></span>
    </button>
  `,
})
export class SwitchToggleComponent {
  readonly checked = input<boolean>(false);
  readonly size = input<'sm' | 'md'>('md');
  readonly disabled = input<boolean>(false);
  readonly changed = output<boolean>();

  readonly sizeClass = computed(() => (this.size() === 'sm' ? 'h-5 w-9' : 'h-6 w-11'));
  readonly thumbSize = computed(() => (this.size() === 'sm' ? 'h-4 w-4' : 'h-5 w-5'));
  readonly activeTranslate = computed(() => (this.size() === 'sm' ? 'translate-x-4' : 'translate-x-5'));

  onClick(): void {
    if (!this.disabled()) this.changed.emit(!this.checked());
  }
}
