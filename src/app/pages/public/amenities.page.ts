import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HOTEL_AMENITIES, photoUrl } from '@app/core/data/mock';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-amenities-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <h1 class="text-title-sm font-bold text-heading">{{ 'amenitiesPage.title' | transloco }}</h1>
        <p class="mx-auto mt-2 max-w-2xl text-muted">{{ 'amenitiesPage.subtitle' | transloco }}</p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (a of amenities; track a.key) {
          <div class="flex items-start gap-4 rounded-2xl border border-themed surface-card p-5">
            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="a.icon" [size]="22" />
            </span>
            <div>
              <h3 class="font-semibold text-heading">{{ 'hotelAmenities.' + a.key | transloco }}</h3>
              <p class="mt-1 text-sm text-muted">{{ 'hotelAmenities.' + a.key + 'Desc' | transloco }}</p>
            </div>
          </div>
        }
      </div>

      <div class="mt-12 overflow-hidden rounded-2xl border border-themed">
        <img [src]="bannerImg" alt="" class="h-64 w-full object-cover sm:h-80" />
      </div>
    </div>
  `,
})
export class AmenitiesPageComponent {
  protected readonly amenities = HOTEL_AMENITIES;
  protected readonly bannerImg = photoUrl('master-suite', 4, 1400, 500);
}
