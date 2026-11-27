import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '@app/core/services/auth.service';
import { PmsService } from '@app/core/services/pms.service';
import { LangService } from '@app/core/services/lang.service';
import { OCCUPANCY_SERIES, TODAY } from '@app/core/data/mock';
import {
  computeMetrics,
  countRoomsByStatus,
  arrivalsToday,
  departuresToday,
  revenueByChannel,
  channelOrder,
  guestById,
  roomTypeById,
} from '@app/core/data/query';
import { formatCurrency } from '@app/core/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { KpiCardComponent } from '@app/components/hotel/kpi-card.component';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { ReservationStatusPillComponent } from '@app/components/hotel/status-pill.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink, TranslocoModule, PageHeaderComponent, KpiCardComponent, ApexChartComponent,
    IconComponent, ReservationStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'dashboard.title' | transloco" [subtitle]="welcome()" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
      <app-kpi-card [title]="'dashboard.kpis.occupancy' | transloco" [value]="m().occupancy + '%'" icon="bed" accent="brand" trend="up" trendValue="4%" />
      <app-kpi-card [title]="'dashboard.kpis.adr' | transloco" [value]="adrLabel()" icon="tag" accent="success" trend="up" trendValue="6%" />
      <app-kpi-card [title]="'dashboard.kpis.revpar' | transloco" [value]="revparLabel()" icon="trending-up" accent="info" />
      <app-kpi-card [title]="'dashboard.kpis.checkinsToday' | transloco" [value]="m().arrivals + ' / ' + m().departures" icon="key" accent="warning" [hint]="'dashboard.kpis.checkinsHint' | transloco" />
      <app-kpi-card [title]="'dashboard.kpis.revenue' | transloco" [value]="revenueLabel()" icon="dollar" accent="brand" [hint]="'dashboard.kpis.revenueHint' | transloco" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ 'dashboard.occupancyTitle' | transloco }}</h3>
        <div class="mt-4">
          <app-apex-chart type="area" [height]="300" [series]="occupancySeries()" [options]="occupancyArea" />
        </div>
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ 'dashboard.channelTitle' | transloco }}</h3>
        <div class="mt-4">
          <app-apex-chart type="donut" [height]="300" [series]="channelSeries()" [options]="channelDonut()" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <!-- Arrivals -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ 'dashboard.arrivalsToday' | transloco }}</h3>
          <a routerLink="/app/checkin" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'common.viewAll' | transloco }}</a>
        </div>
        @if (arrivals().length === 0) {
          <p class="mt-6 text-center text-sm text-muted">{{ 'dashboard.noArrivals' | transloco }}</p>
        } @else {
          <ul class="mt-4 divide-y divide-themed">
            @for (r of arrivals().slice(0, 5); track r.id) {
              <li class="flex items-center gap-3 py-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
                  <app-icon name="log-in" [size]="16" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-heading">{{ guestName(r.guestId) }}</p>
                  <p class="truncate text-xs text-muted">{{ roomTypeName(r.roomTypeId) }} · {{ r.code }}</p>
                </div>
                <app-reservation-status-pill [status]="r.status" />
              </li>
            }
          </ul>
        }
      </div>

      <!-- Departures -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ 'dashboard.departuresToday' | transloco }}</h3>
          <a routerLink="/app/checkin" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'common.viewAll' | transloco }}</a>
        </div>
        @if (departures().length === 0) {
          <p class="mt-6 text-center text-sm text-muted">{{ 'dashboard.noDepartures' | transloco }}</p>
        } @else {
          <ul class="mt-4 divide-y divide-themed">
            @for (r of departures().slice(0, 5); track r.id) {
              <li class="flex items-center gap-3 py-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                  <app-icon name="logout" [size]="16" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-heading">{{ guestName(r.guestId) }}</p>
                  <p class="truncate text-xs text-muted">{{ roomTypeName(r.roomTypeId) }} · {{ r.code }}</p>
                </div>
                <app-reservation-status-pill [status]="r.status" />
              </li>
            }
          </ul>
        }
      </div>

      <!-- Hotel status -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ 'dashboard.hotelStatus' | transloco }}</h3>
          <a routerLink="/app/mapa" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ 'dashboard.viewMap' | transloco }}</a>
        </div>
        <ul class="mt-4 space-y-3">
          @for (s of hotelStatus; track s.key) {
            <li class="flex items-center gap-3">
              <span [class]="'h-3 w-3 rounded-full ' + s.color"></span>
              <span class="flex-1 text-sm text-body">{{ 'roomStatuses.' + s.key | transloco }}</span>
              <span class="text-sm font-semibold text-heading">{{ statusCounts()[s.key] }}</span>
            </li>
          }
          <li class="flex items-center gap-3 border-t border-themed pt-3">
            <span class="h-3 w-3 rounded-full bg-gray-300"></span>
            <span class="flex-1 text-sm font-medium text-body">{{ 'dashboard.totalRooms' | transloco }}</span>
            <span class="text-sm font-bold text-heading">{{ m().totalRooms }}</span>
          </li>
        </ul>
      </div>
    </div>
  `,
})
export class DashboardPageComponent {
  private auth = inject(AuthService);
  private pms = inject(PmsService);
  private transloco = inject(TranslocoService);
  private langSvc = inject(LangService);

  protected readonly m = computed(() =>
    computeMetrics(this.pms.rooms(), this.pms.reservations(), this.pms.roomTypes(), TODAY)
  );
  protected readonly statusCounts = computed(() => countRoomsByStatus(this.pms.rooms()));
  protected readonly arrivals = computed(() => arrivalsToday(this.pms.reservations(), TODAY));
  protected readonly departures = computed(() => departuresToday(this.pms.reservations(), TODAY));
  private readonly channels = channelOrder();
  private readonly channelRev = computed(() => revenueByChannel(this.pms.reservations()));

  protected readonly welcome = computed(() => {
    this.langSvc.lang();
    return this.transloco.translate('dashboard.welcome', { name: this.auth.user()?.name ?? '' });
  });

  protected readonly adrLabel = computed(() => formatCurrency(this.m().adr, this.langSvc.lang()));
  protected readonly revparLabel = computed(() => formatCurrency(this.m().revpar, this.langSvc.lang()));
  protected readonly revenueLabel = computed(() => formatCurrency(this.m().revenueToday, this.langSvc.lang()));

  protected readonly occupancySeries = computed(() => [
    { name: this.transloco.translate('dashboard.kpis.occupancy'), data: OCCUPANCY_SERIES.occupancy },
  ]);
  protected readonly channelSeries = computed(() => this.channels.map((c) => this.channelRev()[c]));

  protected readonly occupancyArea: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: OCCUPANCY_SERIES.categories },
    yaxis: { max: 100, labels: { formatter: (v) => `${Math.round(v)}%` } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
    legend: { show: false },
  };

  protected readonly channelDonut = computed<ApexOptions>(() => {
    this.langSvc.lang();
    return {
      labels: this.channels.map((c) => this.transloco.translate('channels.' + c)),
      legend: { position: 'bottom' },
      colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec'],
      dataLabels: { enabled: true },
      plotOptions: { pie: { donut: { size: '62%' } } },
    };
  });

  protected readonly hotelStatus = [
    { key: 'livre' as const, color: 'bg-success-500' },
    { key: 'ocupado' as const, color: 'bg-brand-500' },
    { key: 'reservado' as const, color: 'bg-gray-400' },
    { key: 'limpeza' as const, color: 'bg-warning-500' },
    { key: 'manutencao' as const, color: 'bg-error-500' },
  ];

  protected guestName = (id: number) => guestById(this.pms.guests(), id)?.name ?? '';
  protected roomTypeName = (id: number) => roomTypeById(this.pms.roomTypes(), id)?.name ?? '';
}
