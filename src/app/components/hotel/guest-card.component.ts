import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';
import type { Guest } from '@app/core/data/types';

const TIER_COLOR: Record<Guest['tier'], 'warning' | 'gray' | 'brand'> = {
  ouro: 'warning',
  prata: 'gray',
  bronze: 'brand',
};

@Component({
  selector: 'app-guest-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="picked.emit(guest())"
      class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:shadow-theme-md"
    >
      <app-avatar [name]="guest().name" size="lg" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <p class="truncate font-semibold text-heading">{{ guest().name }}</p>
          <app-badge [color]="tierColor()">{{ 'tiers.' + guest().tier | transloco }}</app-badge>
        </div>
        <p class="truncate text-sm text-muted">{{ guest().email }}</p>
        <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span class="inline-flex items-center gap-1">
            <app-icon name="phone" [size]="13" /> {{ guest().phone }}
          </span>
          <span class="inline-flex items-center gap-1">
            <app-icon name="bed" [size]="13" /> {{ staysLabel() }}
          </span>
        </div>
      </div>
      <app-icon name="chevron-right" [size]="18" class="text-gray-400" />
    </button>
  `,
})
export class GuestCardComponent {
  private transloco = inject(TranslocoService);
  readonly guest = input.required<Guest>();
  readonly picked = output<Guest>();

  protected readonly tierColor = computed(() => TIER_COLOR[this.guest().tier]);
  protected readonly staysLabel = computed(() => {
    const c = this.guest().stays;
    const key = c === 1 ? 'guests.staysCount' : 'guests.staysCount_plural';
    return this.transloco.translate(key, { count: c });
  });
}
