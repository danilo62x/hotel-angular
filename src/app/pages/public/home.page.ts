import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { HOTEL_AMENITIES, TESTIMONIALS, photoUrl } from '@app/core/data/mock';
import { BookingWidgetComponent } from '@app/components/hotel/booking-widget.component';
import { RoomTypeCardComponent } from '@app/components/hotel/room-type-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [TranslocoModule, BookingWidgetComponent, RoomTypeCardComponent, IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0">
        <img [src]="heroImg" alt="" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-gray-950/85 via-gray-950/60 to-gray-950/30"></div>
      </div>
      <div class="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <app-icon name="star" [size]="13" /> {{ 'home.heroBadge' | transloco }}
          </span>
          <h1 class="mt-5 text-title-md font-bold text-white sm:text-title-lg">{{ 'home.heroTitle' | transloco }}</h1>
          <p class="mt-4 max-w-xl text-lg text-gray-200">{{ 'home.heroSubtitle' | transloco }}</p>
        </div>

        <div class="mt-10 max-w-4xl rounded-2xl bg-white/95 p-5 shadow-theme-xl backdrop-blur dark:bg-gray-dark/95">
          <app-booking-widget variant="row" [submitLabel]="'home.checkAvailability' | transloco" (submitted)="goRooms()" />
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="border-b border-themed surface-card">
      <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
        @for (s of stats; track s.key) {
          <div class="text-center">
            <p class="text-title-sm font-bold text-brand-500">{{ s.value }}</p>
            <p class="mt-1 text-sm text-muted">{{ 'home.stats.' + s.key | transloco }}</p>
          </div>
        }
      </div>
    </section>

    <!-- Featured rooms -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-8 text-center">
        <h2 class="text-title-sm font-bold text-heading">{{ 'home.featuredTitle' | transloco }}</h2>
        <p class="mt-2 text-muted">{{ 'home.featuredSubtitle' | transloco }}</p>
      </div>
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        @for (rt of featured(); track rt.id) {
          <app-room-type-card [roomType]="rt" />
        }
      </div>
      <div class="mt-8 text-center">
        <button
          type="button"
          (click)="goRooms()"
          class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ 'home.viewAllRooms' | transloco }} <app-icon name="arrow-right" [size]="16" />
        </button>
      </div>
    </section>

    <!-- Amenities -->
    <section class="border-y border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ 'home.amenitiesTitle' | transloco }}</h2>
          <p class="mt-2 text-muted">{{ 'home.amenitiesSubtitle' | transloco }}</p>
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          @for (a of amenities; track a.key) {
            <div class="flex flex-col items-center gap-2 rounded-xl border border-themed p-4 text-center">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="a.icon" [size]="20" />
              </span>
              <span class="text-xs font-medium text-body">{{ 'hotelAmenities.' + a.key | transloco }}</span>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Gallery -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-8 text-center">
        <h2 class="text-title-sm font-bold text-heading">{{ 'home.galleryTitle' | transloco }}</h2>
        <p class="mt-2 text-muted">{{ 'home.gallerySubtitle' | transloco }}</p>
      </div>
      <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
        @for (g of gallery; track $index; let i = $index) {
          <div [class]="'overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 ' + (i % 5 === 0 ? 'col-span-2 row-span-2' : '')">
            <img [src]="galleryImg(g, i)" alt="" loading="lazy" class="aspect-square h-full w-full object-cover transition hover:scale-105" />
          </div>
        }
      </div>
    </section>

    <!-- Testimonials -->
    <section class="border-y border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ 'home.testimonialsTitle' | transloco }}</h2>
          <p class="mt-2 text-muted">{{ 'home.testimonialsSubtitle' | transloco }}</p>
        </div>
        <div class="grid gap-6 md:grid-cols-3">
          @for (tm of testimonials; track tm.key) {
            <figure class="rounded-2xl border border-themed p-6">
              <div class="flex gap-1 text-warning-400">
                @for (st of [1,2,3,4,5]; track st) {
                  <app-icon name="star" [size]="16" class="fill-current" />
                }
              </div>
              <blockquote class="mt-4 text-sm text-body">“{{ 'testimonials.' + tm.key | transloco }}”</blockquote>
              <figcaption class="mt-4 flex items-center gap-3">
                <app-avatar [name]="'testimonials.' + tm.key + 'Name' | transloco" size="sm" />
                <div>
                  <p class="text-sm font-semibold text-heading">{{ 'testimonials.' + tm.key + 'Name' | transloco }}</p>
                  <p class="text-xs text-muted">{{ 'testimonials.' + tm.key + 'Role' | transloco }}</p>
                </div>
              </figcaption>
            </figure>
          }
        </div>
      </div>
    </section>

    <!-- Location -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 class="text-title-sm font-bold text-heading">{{ 'home.locationTitle' | transloco }}</h2>
          <p class="mt-3 text-muted">{{ 'home.locationText' | transloco }}</p>
          <ul class="mt-5 space-y-3 text-sm">
            <li class="flex items-center gap-3 text-body"><app-icon name="map-pin" [size]="18" class="text-brand-500" /> {{ 'contact.addressValue' | transloco }}</li>
            <li class="flex items-center gap-3 text-body"><app-icon name="phone" [size]="18" class="text-brand-500" /> {{ 'contact.phoneValue' | transloco }}</li>
            <li class="flex items-center gap-3 text-body"><app-icon name="mail" [size]="18" class="text-brand-500" /> {{ 'contact.emailValue' | transloco }}</li>
          </ul>
        </div>
        <div class="relative overflow-hidden rounded-2xl border border-themed">
          <img [src]="locationImg" alt="" class="h-full w-full object-cover" />
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="bg-brand-500">
      <div class="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h2 class="text-title-sm font-bold text-white">{{ 'home.ctaTitle' | transloco }}</h2>
        <p class="mt-2 text-brand-100">{{ 'home.ctaSubtitle' | transloco }}</p>
        <button
          type="button"
          (click)="goRooms()"
          class="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
        >
          <app-icon name="concierge-bell" [size]="18" /> {{ 'home.ctaButton' | transloco }}
        </button>
      </div>
    </section>
  `,
})
export class HomePageComponent {
  private pms = inject(PmsService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  protected readonly featured = computed(() => this.pms.roomTypes().filter((r) => r.featured).slice(0, 3));
  protected readonly amenities = HOTEL_AMENITIES.slice(0, 12);
  protected readonly testimonials = TESTIMONIALS;
  protected readonly stats = [
    { value: '120+', key: 'rooms' },
    { value: '4.8', key: 'rating' },
    { value: '60k', key: 'guests' },
    { value: '15', key: 'years' },
  ];
  protected readonly gallery = [
    'deluxe-vista-mar', 'family-suite', 'master-suite', 'superior-twin',
    'standard-casal', 'studio-executivo', 'deluxe-vista-mar', 'master-suite',
  ];

  protected readonly heroImg = photoUrl('master-suite', 2, 1600, 900);
  protected readonly locationImg = photoUrl('deluxe-vista-mar', 3, 800, 500);

  protected galleryImg = (slug: string, i: number) => photoUrl(slug, (i % 5) + 1, 500, 500);

  protected goRooms(): void {
    this.router.navigate(['/quartos']);
  }
}
