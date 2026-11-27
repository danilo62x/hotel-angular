import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { photoUrl } from '@app/core/data/mock';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <section class="relative overflow-hidden">
        <img [src]="heroImg" alt="" class="h-72 w-full object-cover sm:h-96" />
        <div class="absolute inset-0 flex items-center bg-gray-950/55">
          <div class="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 class="max-w-2xl text-title-md font-bold text-white">{{ 'about.title' | transloco }}</h1>
            <p class="mt-3 max-w-xl text-gray-200">{{ 'about.subtitle' | transloco }}</p>
          </div>
        </div>
      </section>

      <section class="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 class="text-title-sm font-bold text-heading">{{ 'about.missionTitle' | transloco }}</h2>
        <p class="mt-4 text-lg text-muted">{{ 'about.missionText' | transloco }}</p>
      </section>

      <section class="border-y border-themed surface-card">
        <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
          @for (s of stats; track s.key) {
            <div class="text-center">
              <p class="text-title-sm font-bold text-brand-500">{{ s.value }}</p>
              <p class="mt-1 text-sm text-muted">{{ 'about.stats.' + s.key | transloco }}</p>
            </div>
          }
        </div>
      </section>

      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 class="mb-8 text-center text-title-sm font-bold text-heading">{{ 'about.valuesTitle' | transloco }}</h2>
        <div class="grid gap-6 md:grid-cols-3">
          @for (v of values; track v.key) {
            <div class="rounded-2xl border border-themed p-6 text-center">
              <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="v.icon" [size]="22" />
              </span>
              <h3 class="mt-4 font-semibold text-heading">{{ 'about.' + v.key + 'Title' | transloco }}</h3>
              <p class="mt-2 text-sm text-muted">{{ 'about.' + v.key + 'Text' | transloco }}</p>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export class AboutPageComponent {
  protected readonly heroImg = photoUrl('deluxe-vista-mar', 5, 1600, 600);
  protected readonly values = [
    { key: 'value1', icon: 'concierge-bell' },
    { key: 'value2', icon: 'sparkles' },
    { key: 'value3', icon: 'shield-check' },
  ];
  protected readonly stats = [
    { value: '15', key: 'years' },
    { value: '120+', key: 'rooms' },
    { value: '60k', key: 'guests' },
    { value: '4.8', key: 'rating' },
  ];
}
