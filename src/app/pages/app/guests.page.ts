import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { LangService } from '@app/core/services/lang.service';
import { roomTypeById } from '@app/core/data/query';
import { formatCurrency, formatDate } from '@app/core/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { GuestCardComponent } from '@app/components/hotel/guest-card.component';
import { FilterBarComponent } from '@app/components/hotel/filter-bar.component';
import { PaginationComponent } from '@app/components/ui/pagination.component';
import { ModalBaseComponent } from '@app/components/ui/modal-base.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { ReservationStatusPillComponent } from '@app/components/hotel/status-pill.component';
import type { Guest } from '@app/core/data/types';

const TIER_COLOR: Record<Guest['tier'], 'warning' | 'gray' | 'brand'> = {
  ouro: 'warning',
  prata: 'gray',
  bronze: 'brand',
};
const PAGE_SIZE = 9;

@Component({
  selector: 'app-guests-page',
  standalone: true,
  imports: [
    TranslocoModule, PageHeaderComponent, GuestCardComponent, FilterBarComponent, PaginationComponent,
    ModalBaseComponent, AvatarComponent, BadgeComponent, IconComponent, ReservationStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'guests.title' | transloco" [subtitle]="'guests.subtitle' | transloco" />

    <div class="mb-4">
      <app-filter-bar
        [searchValue]="query()"
        [searchPlaceholder]="'guests.searchPlaceholder' | transloco"
        [selects]="selects()"
        (searchChange)="setQuery($event)"
        (selectChange)="setTier($event.value)"
        (cleared)="clear()"
      />
    </div>

    <p class="mb-4 text-sm text-muted">{{ resultsLabel() }}</p>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      @for (g of pageItems(); track g.id) {
        <app-guest-card [guest]="g" (picked)="selected.set($event)" />
      }
    </div>

    <div class="mt-6">
      <app-pagination [page]="safePage()" [pageCount]="pageCount()" (onPage)="page.set($event)" />
    </div>

    <app-modal-base [open]="selected() !== null" [title]="'guests.profile' | transloco" size="lg" (closed)="selected.set(null)">
      @if (selected(); as g) {
        <div class="space-y-6">
          <div class="flex items-center gap-4">
            <app-avatar [name]="g.name" size="xl" />
            <div>
              <div class="flex items-center gap-2">
                <p class="text-lg font-semibold text-heading">{{ g.name }}</p>
                <app-badge [color]="tierColor(g.tier)">{{ 'tiers.' + g.tier | transloco }}</app-badge>
              </div>
              <p class="text-sm text-muted">{{ g.country }} · {{ staysLabel(g.stays) }}</p>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex items-center gap-3"><app-icon name="mail" [size]="16" class="text-muted" /> <span class="text-sm text-body">{{ g.email }}</span></div>
            <div class="flex items-center gap-3"><app-icon name="phone" [size]="16" class="text-muted" /> <span class="text-sm text-body">{{ g.phone }}</span></div>
            <div class="flex items-center gap-3"><app-icon name="file-text" [size]="16" class="text-muted" /> <span class="text-sm text-body">{{ g.document }}</span></div>
          </div>

          @if (g.notes) {
            <div class="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{{ g.notes }}</div>
          }

          <div>
            <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ 'guests.history' | transloco }}</p>
            @if (history().length === 0) {
              <p class="text-sm text-muted">{{ 'guests.noHistory' | transloco }}</p>
            } @else {
              <ul class="divide-y divide-themed">
                @for (r of history(); track r.id) {
                  <li class="flex items-center gap-3 py-2.5">
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm font-medium text-heading">{{ r.code }} · {{ roomTypeName(r.roomTypeId) }}</p>
                      <p class="text-xs text-muted">{{ dateOf(r.checkIn) }} → {{ dateOf(r.checkOut) }}</p>
                    </div>
                    <span class="text-sm font-medium text-heading">{{ currency(r.total) }}</span>
                    <app-reservation-status-pill [status]="r.status" />
                  </li>
                }
              </ul>
            }
          </div>
        </div>
      }
    </app-modal-base>
  `,
})
export class GuestsPageComponent {
  private pms = inject(PmsService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  protected query = signal('');
  protected tier = signal('');
  protected page = signal(1);
  protected selected = signal<Guest | null>(null);

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const t = this.tier();
    return this.pms.guests().filter((g) => {
      if (t && g.tier !== t) return false;
      if (!q) return true;
      return g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q) || g.document.toLowerCase().includes(q);
    });
  });

  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  protected readonly safePage = computed(() => Math.min(this.page(), this.pageCount()));
  protected readonly pageItems = computed(() =>
    this.filtered().slice((this.safePage() - 1) * PAGE_SIZE, this.safePage() * PAGE_SIZE)
  );

  protected readonly history = computed(() => {
    const g = this.selected();
    return g ? this.pms.reservations().filter((r) => r.guestId === g.id) : [];
  });

  protected readonly selects = computed(() => {
    this.langSvc.lang();
    return [
      {
        value: this.tier(),
        options: [
          { value: '', label: this.transloco.translate('guests.allTiers') },
          { value: 'ouro', label: this.transloco.translate('tiers.ouro') },
          { value: 'prata', label: this.transloco.translate('tiers.prata') },
          { value: 'bronze', label: this.transloco.translate('tiers.bronze') },
        ],
      },
    ];
  });

  protected readonly resultsLabel = computed(() => {
    const c = this.filtered().length;
    const key = c === 1 ? 'guests.resultsCount' : 'guests.resultsCount_plural';
    return this.transloco.translate(key, { count: c });
  });

  protected setQuery(v: string): void {
    this.query.set(v);
    this.page.set(1);
  }
  protected setTier(v: string): void {
    this.tier.set(v);
    this.page.set(1);
  }
  protected clear(): void {
    this.query.set('');
    this.tier.set('');
    this.page.set(1);
  }

  protected staysLabel(c: number): string {
    const key = c === 1 ? 'guests.staysCount' : 'guests.staysCount_plural';
    return this.transloco.translate(key, { count: c });
  }
  protected tierColor = (t: Guest['tier']) => TIER_COLOR[t];
  protected roomTypeName = (id: number) => roomTypeById(this.pms.roomTypes(), id)?.name ?? '';
  protected dateOf = (iso: string) => formatDate(iso, this.langSvc.lang());
  protected currency = (v: number) => formatCurrency(v, this.langSvc.lang());
}
