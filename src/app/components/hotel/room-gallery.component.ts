import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import { photoUrl } from '@app/core/data/mock';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-room-gallery',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <div class="grid gap-3 sm:grid-cols-4 sm:grid-rows-2">
        <button
          type="button"
          (click)="openAt(0)"
          class="relative col-span-2 row-span-2 aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 sm:aspect-auto"
        >
          <img [src]="thumb(1)" [alt]="alt()" class="h-full w-full object-cover transition hover:scale-105" />
        </button>
        @for (i of thumbIndices(); track i) {
          <button
            type="button"
            (click)="openAt(i - 1)"
            class="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:block"
          >
            <img [src]="thumbSm(i)" [alt]="alt() + ' ' + i" class="h-full w-full object-cover transition hover:scale-105" />
            @if (i === 4 && count() > 5) {
              <span class="absolute inset-0 flex items-center justify-center bg-gray-900/55 text-sm font-semibold text-white">
                +{{ count() - 4 }}
              </span>
            }
          </button>
        }
      </div>

      @if (lightbox()) {
        <div class="fixed inset-0 z-[90] flex items-center justify-center bg-gray-950/90 p-4" (click)="lightbox.set(false)">
          <button
            type="button"
            class="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            (click)="lightbox.set(false)"
            aria-label="Fechar"
          >
            <app-icon name="x" [size]="22" />
          </button>
          <button
            type="button"
            class="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            (click)="$event.stopPropagation(); go(-1)"
            aria-label="Anterior"
          >
            <app-icon name="chevron-left" [size]="24" />
          </button>
          <img
            [src]="large()"
            [alt]="alt() + ' ' + (active() + 1)"
            class="max-h-[85vh] max-w-full rounded-xl object-contain"
            (click)="$event.stopPropagation()"
          />
          <button
            type="button"
            class="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            (click)="$event.stopPropagation(); go(1)"
            aria-label="Próximo"
          >
            <app-icon name="chevron-right" [size]="24" />
          </button>
          <span class="absolute bottom-5 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
            {{ active() + 1 }} / {{ count() }}
          </span>
        </div>
      }
    </div>
  `,
})
export class RoomGalleryComponent {
  readonly slug = input.required<string>();
  readonly count = input.required<number>();
  readonly alt = input.required<string>();

  protected active = signal(0);
  protected lightbox = signal(false);

  protected readonly thumbIndices = computed(() =>
    Array.from({ length: this.count() }, (_, i) => i + 1).slice(1, 5)
  );
  protected readonly large = computed(() => photoUrl(this.slug(), this.active() + 1, 1200, 800));

  constructor() {
    effect(() => {
      document.body.style.overflow = this.lightbox() ? 'hidden' : '';
    });
  }

  protected thumb = (i: number) => photoUrl(this.slug(), i, 800, 600);
  protected thumbSm = (i: number) => photoUrl(this.slug(), i, 400, 300);

  protected openAt(i: number): void {
    this.active.set(i);
    this.lightbox.set(true);
  }

  protected go(dir: number): void {
    const c = this.count();
    this.active.update((a) => (a + dir + c) % c);
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (!this.lightbox()) return;
    if (e.key === 'Escape') this.lightbox.set(false);
    if (e.key === 'ArrowRight') this.go(1);
    if (e.key === 'ArrowLeft') this.go(-1);
  }
}
