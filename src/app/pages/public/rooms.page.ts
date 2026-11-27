import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { filterRoomTypes } from '@app/core/data/query';
import { RoomTypeCardComponent } from '@app/components/hotel/room-type-card.component';
import { BookingWidgetComponent } from '@app/components/hotel/booking-widget.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const AMENITY_FILTERS = ['wifi', 'balcony', 'seaView', 'bathtub', 'workspace', 'jacuzzi'];

@Component({
  selector: 'app-rooms-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, RoomTypeCardComponent, BookingWidgetComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6">
        <h1 class="text-title-sm font-bold text-heading">{{ 'rooms.title' | transloco }}</h1>
        <p class="mt-1 text-muted">{{ 'rooms.subtitle' | transloco }}</p>
      </div>

      <div class="mb-8 rounded-2xl border border-themed surface-card p-5">
        <app-booking-widget variant="row" [submitLabel]="'booking.search' | transloco" />
      </div>

      <div class="grid gap-8 lg:grid-cols-[260px_1fr]">
        <!-- Filters -->
        <aside class="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div class="flex items-center justify-between">
            <h2 class="flex items-center gap-2 font-semibold text-heading">
              <app-icon name="sliders" [size]="18" /> {{ 'rooms.filters' | transloco }}
            </h2>
            <button type="button" (click)="clear()" class="text-xs font-medium text-brand-600 hover:text-brand-700">
              {{ 'common.clearFilters' | transloco }}
            </button>
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium text-heading">{{ 'rooms.capacity' | transloco }}</label>
            <select
              [ngModel]="capacity()"
              (ngModelChange)="capacity.set(+$event)"
              class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
            >
              <option [value]="0" class="bg-white dark:bg-gray-dark">{{ 'common.all' | transloco }}</option>
              @for (c of [1,2,3,4]; track c) {
                <option [value]="c" class="bg-white dark:bg-gray-dark">{{ guestLabel(c) }}+</option>
              }
            </select>
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium text-heading">
              {{ 'rooms.maxRate' | transloco }}: R$ {{ maxRate() }}
            </label>
            <input
              type="range"
              [min]="300"
              [max]="1000"
              [step]="20"
              [ngModel]="maxRate()"
              (ngModelChange)="maxRate.set(+$event)"
              class="w-full"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium text-heading">{{ 'rooms.amenities' | transloco }}</label>
            <div class="space-y-2">
              @for (a of amenityFilters; track a) {
                <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
                  <input
                    type="checkbox"
                    [checked]="amenities().includes(a)"
                    (change)="toggleAmenity(a)"
                    class="h-4 w-4 rounded border-themed accent-brand-500"
                  />
                  {{ 'amenities.' + a | transloco }}
                </label>
              }
            </div>
          </div>
        </aside>

        <!-- Results -->
        <div>
          <p class="mb-4 text-sm text-muted">{{ resultsLabel() }}</p>
          @if (filtered().length === 0) {
            <app-empty-state icon="bed" [title]="'rooms.emptyTitle' | transloco" [description]="'rooms.emptyDesc' | transloco" />
          } @else {
            <div class="grid gap-6 sm:grid-cols-2">
              @for (rt of filtered(); track rt.id) {
                <app-room-type-card [roomType]="rt" />
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class RoomsPageComponent {
  private pms = inject(PmsService);
  private transloco = inject(TranslocoService);

  protected readonly amenityFilters = AMENITY_FILTERS;
  protected capacity = signal(0);
  protected maxRate = signal(1000);
  protected amenities = signal<string[]>([]);

  protected readonly filtered = computed(() =>
    filterRoomTypes(this.pms.roomTypes(), {
      capacity: this.capacity() || undefined,
      maxRate: this.maxRate(),
      amenities: this.amenities(),
    })
  );

  protected readonly resultsLabel = computed(() => {
    const c = this.filtered().length;
    const key = c === 1 ? 'rooms.resultsCount' : 'rooms.resultsCount_plural';
    return this.transloco.translate(key, { count: c });
  });

  protected guestLabel(c: number): string {
    const key = c === 1 ? 'booking.guestCount' : 'booking.guestCount_plural';
    return this.transloco.translate(key, { count: c });
  }

  protected toggleAmenity(a: string): void {
    this.amenities.update((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  protected clear(): void {
    this.capacity.set(0);
    this.maxRate.set(1000);
    this.amenities.set([]);
  }
}
