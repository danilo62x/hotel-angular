import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { photoUrl } from '@app/core/data/mock';
import { formatCurrency } from '@app/core/lib/format';
import { LangService } from '@app/core/services/lang.service';
import { IconComponent } from '../ui/icon-base.component';
import { BadgeComponent } from '../ui/badge.component';
import type { RoomType } from '@app/core/data/types';

@Component({
  selector: 'app-room-type-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [routerLink]="['/quartos', rt().slug]"
      class="group surface-card flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-lg"
    >
      <div class="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          [src]="cover()"
          [alt]="rt().name"
          loading="lazy"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        @if (rt().featured) {
          <span class="absolute left-3 top-3">
            <app-badge color="brand" variant="solid" icon="star">{{ 'rooms.featured' | transloco }}</app-badge>
          </span>
        }
        <span class="absolute bottom-3 right-3 rounded-lg bg-gray-900/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {{ rt().size }} m²
        </span>
      </div>

      <div class="flex flex-1 flex-col p-5">
        <h3 class="text-base font-semibold text-heading group-hover:text-brand-600">{{ rt().name }}</h3>
        <p class="mt-1 line-clamp-2 text-sm text-muted">{{ rt().description }}</p>

        <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span class="inline-flex items-center gap-1.5">
            <app-icon name="users" [size]="14" /> {{ guestLabel() }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <app-icon name="bed" [size]="14" /> {{ 'beds.' + rt().bed | transloco }}
          </span>
        </div>

        <div class="mt-3 flex flex-wrap gap-1.5">
          @for (a of rt().amenities.slice(0, 3); track a) {
            <span class="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {{ 'amenities.' + a | transloco }}
            </span>
          }
        </div>

        <div class="mt-auto flex items-end justify-between pt-4">
          <div>
            <span class="text-xs text-muted">{{ 'common.from' | transloco }}</span>
            <p class="text-lg font-bold text-heading">
              {{ rate() }}
              <span class="text-xs font-normal text-muted"> {{ 'common.perNight' | transloco }}</span>
            </p>
          </div>
          <span class="inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
            {{ 'rooms.view' | transloco }} <app-icon name="arrow-right" [size]="14" />
          </span>
        </div>
      </div>
    </a>
  `,
})
export class RoomTypeCardComponent {
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);
  readonly roomType = input.required<RoomType>();
  protected readonly rt = this.roomType;

  protected readonly cover = computed(() => photoUrl(this.rt().slug, 1, 600, 450));
  protected readonly rate = computed(() => formatCurrency(this.rt().baseRate, this.langSvc.lang()));
  protected readonly guestLabel = computed(() => {
    this.langSvc.lang();
    const c = this.rt().capacity;
    const key = c === 1 ? 'booking.guestCount' : 'booking.guestCount_plural';
    return this.transloco.translate(key, { count: c });
  });
}
