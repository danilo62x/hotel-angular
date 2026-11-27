import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  effect,
  input,
  output,
} from '@angular/core';
import { IconComponent } from './icon-base.component';

const SIZE_MAP = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' } as const;
type Size = keyof typeof SIZE_MAP;

@Component({
  selector: 'app-modal-base',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-[80] flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm"
        (click)="onBackdrop($event)"
      >
        <div [class]="'surface-card relative w-full overflow-hidden rounded-2xl border shadow-theme-xl ' + sizeClass()">
          @if (title() || subtitle() || closable()) {
            <header class="flex items-center justify-between border-b border-themed px-5 py-4">
              <div>
                @if (title()) { <h3 class="text-base font-semibold text-heading">{{ title() }}</h3> }
                @if (subtitle()) { <p class="mt-0.5 text-xs text-muted">{{ subtitle() }}</p> }
              </div>
              @if (closable()) {
                <button
                  type="button"
                  aria-label="Fechar"
                  (click)="closed.emit()"
                  class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <app-icon name="x" [size]="20" />
                </button>
              }
            </header>
          }
          <div class="px-5 py-5"><ng-content /></div>
        </div>
      </div>
    }
  `,
})
export class ModalBaseComponent {
  readonly open = input<boolean>(false);
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly size = input<Size>('md');
  readonly closable = input<boolean>(true);
  readonly closed = output<void>();

  readonly sizeClass = computed(() => SIZE_MAP[this.size()]);

  constructor() {
    effect(() => {
      document.body.style.overflow = this.open() ? 'hidden' : '';
    });
  }

  onBackdrop(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.open()) this.closed.emit();
  }
}
