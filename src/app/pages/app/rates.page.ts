import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { UiService } from '@app/core/services/ui.service';
import { LangService } from '@app/core/services/lang.service';
import { rateDates, rateOn } from '@app/core/data/query';
import { formatCurrency, formatDateShort, formatWeekday } from '@app/core/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { RateCellComponent } from '@app/components/hotel/rate-cell.component';
import { ModalBaseComponent } from '@app/components/ui/modal-base.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';
import type { RateEntry } from '@app/core/data/types';

@Component({
  selector: 'app-rates-page',
  standalone: true,
  imports: [
    FormsModule, TranslocoModule, PageHeaderComponent, RateCellComponent, ModalBaseComponent, SwitchToggleComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'rates.title' | transloco" [subtitle]="'rates.subtitle' | transloco" />

    <div class="space-y-3 overflow-x-auto">
      <!-- Header row -->
      <div class="surface-card sticky top-0 z-10 grid items-end gap-2 rounded-xl border p-3" [style.gridTemplateColumns]="gridCols()">
        <span class="text-xs font-semibold uppercase tracking-wider text-muted">{{ 'rates.roomType' | transloco }}</span>
        @for (d of dates(); track d) {
          <div class="text-center">
            <p class="text-[10px] uppercase text-muted">{{ weekday(d) }}</p>
            <p class="text-xs font-semibold text-heading">{{ dateShort(d) }}</p>
          </div>
        }
      </div>

      @for (rt of pms.roomTypes(); track rt.id) {
        <div class="surface-card grid items-center gap-2 rounded-xl border p-3" [style.gridTemplateColumns]="gridCols()">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-heading">{{ rt.name }}</p>
            <p class="text-xs text-muted">{{ 'common.from' | transloco }} {{ currency(rt.baseRate) }}</p>
          </div>
          @for (d of dates(); track d) {
            @let entry = entryFor(rt.id, d);
            @if (entry) {
              <app-rate-cell [entry]="entry" [lang]="lang()" (picked)="openEdit($event)" />
            } @else {
              <div></div>
            }
          }
        </div>
      }
    </div>

    <div class="mt-4 flex flex-wrap gap-4 text-xs text-muted">
      <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-warning-500"></span> {{ 'rates.soldOut' | transloco }}</span>
      <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-error-500"></span> {{ 'rates.closed' | transloco }}</span>
      <span>{{ 'rates.legendHint' | transloco }}</span>
    </div>

    <app-modal-base
      [open]="editing() !== null"
      [title]="'rates.editTitle' | transloco"
      [subtitle]="editSubtitle()"
      size="sm"
      (closed)="editing.set(null)"
    >
      @if (editing() && current()) {
        <div class="space-y-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ 'rates.nightlyRate' | transloco }}</label>
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">R$</span>
              <input
                type="number"
                min="0"
                step="10"
                [ngModel]="rateValue()"
                (ngModelChange)="rateValue.set(+$event)"
                class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2.5 pl-10 pr-3 text-sm text-body"
              />
            </div>
          </div>
          <div class="flex items-center justify-between rounded-lg border border-themed px-3 py-2.5">
            <div>
              <p class="text-sm font-medium text-heading">{{ 'rates.openForSale' | transloco }}</p>
              <p class="text-xs text-muted">{{ 'rates.openHint' | transloco }}</p>
            </div>
            <app-switch-toggle [checked]="!current()!.closed" (changed)="toggleClosed()" />
          </div>
          <p class="text-xs text-muted">{{ availableLabel() }}</p>
        </div>
      }
      <div class="mt-5 flex items-center justify-end gap-2">
        <button type="button" (click)="editing.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{{ 'common.cancel' | transloco }}</button>
        <button type="button" (click)="save()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ 'common.save' | transloco }}</button>
      </div>
    </app-modal-base>
  `,
})
export class RatesPageComponent {
  protected pms = inject(PmsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  protected editing = signal<{ roomTypeId: number; date: string } | null>(null);
  protected rateValue = signal(0);

  protected readonly dates = computed(() => rateDates(this.pms.rates()).slice(0, 14));
  protected readonly gridCols = computed(() => `160px repeat(${this.dates().length}, minmax(72px, 1fr))`);
  protected readonly lang = computed(() => this.langSvc.lang());

  protected readonly current = computed(() => {
    const e = this.editing();
    return e ? rateOn(this.pms.rates(), e.roomTypeId, e.date) : undefined;
  });
  protected readonly editingType = computed(() => {
    const e = this.editing();
    return e ? this.pms.roomTypes().find((r) => r.id === e.roomTypeId) : undefined;
  });
  protected readonly editSubtitle = computed(() => {
    const e = this.editing();
    return e ? `${this.editingType()?.name} · ${formatDateShort(e.date, this.lang())}` : '';
  });
  protected readonly availableLabel = computed(() => {
    const c = this.current()?.available ?? 0;
    const key = c === 1 ? 'rates.available' : 'rates.available_plural';
    return this.transloco.translate(key, { count: c });
  });

  protected entryFor = (roomTypeId: number, date: string) => rateOn(this.pms.rates(), roomTypeId, date);

  protected openEdit(entry: RateEntry): void {
    this.editing.set({ roomTypeId: entry.roomTypeId, date: entry.date });
    this.rateValue.set(entry.rate);
  }

  protected save(): void {
    const e = this.editing();
    if (!e) return;
    this.pms.setRate(e.roomTypeId, e.date, this.rateValue());
    this.ui.notifySuccess(this.transloco.translate('rates.saved'));
    this.editing.set(null);
  }

  protected toggleClosed(): void {
    const e = this.editing();
    if (!e) return;
    this.pms.toggleClosed(e.roomTypeId, e.date);
    this.ui.notifySuccess(this.transloco.translate('rates.availabilityUpdated'));
  }

  protected weekday = (d: string) => formatWeekday(d, this.lang());
  protected dateShort = (d: string) => formatDateShort(d, this.lang());
  protected currency = (v: number) => formatCurrency(v, this.lang());
}
