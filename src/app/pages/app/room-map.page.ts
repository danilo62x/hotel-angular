import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PmsService } from '@app/core/services/pms.service';
import { UiService } from '@app/core/services/ui.service';
import { roomsByFloor, countRoomsByStatus, roomTypeById } from '@app/core/data/query';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { ModalBaseComponent } from '@app/components/ui/modal-base.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import {
  RoomStatusTileComponent,
  StatusLegendComponent,
} from '@app/components/hotel/room-status-tile.component';
import { RoomStatusPillComponent } from '@app/components/hotel/status-pill.component';
import type { Room, RoomStatus } from '@app/core/data/types';

const ACTIONS: { status: RoomStatus; icon: string; color: string }[] = [
  { status: 'livre', icon: 'check', color: 'text-success-500' },
  { status: 'ocupado', icon: 'log-in', color: 'text-brand-500' },
  { status: 'limpeza', icon: 'sparkles', color: 'text-warning-500' },
  { status: 'manutencao', icon: 'wrench', color: 'text-error-500' },
  { status: 'reservado', icon: 'calendar', color: 'text-gray-400' },
];

@Component({
  selector: 'app-room-map-page',
  standalone: true,
  imports: [
    TranslocoModule, PageHeaderComponent, ModalBaseComponent, IconComponent,
    RoomStatusTileComponent, StatusLegendComponent, RoomStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="'roomMap.title' | transloco" [subtitle]="'roomMap.subtitle' | transloco" />

    <div class="surface-card mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4">
      <app-status-legend />
      <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>{{ 'roomStatuses.livre' | transloco }}: <b class="text-heading">{{ counts().livre }}</b></span>
        <span>{{ 'roomStatuses.ocupado' | transloco }}: <b class="text-heading">{{ counts().ocupado }}</b></span>
        <span>{{ 'roomStatuses.limpeza' | transloco }}: <b class="text-heading">{{ counts().limpeza }}</b></span>
        <span>{{ 'roomStatuses.manutencao' | transloco }}: <b class="text-heading">{{ counts().manutencao }}</b></span>
      </div>
    </div>

    <div class="space-y-6">
      @for (fg of floors(); track fg.floor) {
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 flex items-center gap-2 text-sm font-semibold text-heading">
            <app-icon name="layers" [size]="16" class="text-brand-500" />
            {{ 'roomMap.floor' | transloco: { floor: fg.floor } }}
          </h3>
          <div class="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            @for (room of fg.rooms; track room.id) {
              <app-room-status-tile
                [room]="room"
                [typeName]="roomTypeName(room.roomTypeId)"
                (picked)="active.set($event)"
              />
            }
          </div>
        </div>
      }
    </div>

    <app-modal-base
      [open]="active() !== null"
      [title]="active() ? ('roomMap.roomTitle' | transloco: { number: active()!.number }) : ''"
      [subtitle]="activeType()?.name"
      size="sm"
      (closed)="active.set(null)"
    >
      @if (active(); as room) {
        <div class="space-y-4">
          <div class="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2.5 dark:bg-gray-900">
            <span class="text-sm text-muted">{{ 'roomMap.currentStatus' | transloco }}</span>
            <app-room-status-pill [status]="room.status" />
          </div>
          <p class="text-sm font-medium text-heading">{{ 'roomMap.changeStatus' | transloco }}</p>
          <div class="grid grid-cols-1 gap-2">
            @for (a of actions; track a.status) {
              <button
                type="button"
                (click)="apply(a.status)"
                [disabled]="a.status === room.status"
                [class]="
                  'flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-40 ' +
                  (a.status === room.status ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed text-body hover:border-brand-300')
                "
              >
                <app-icon [name]="a.icon" [size]="16" [class]="a.color" />
                {{ 'roomMap.setTo' | transloco: { status: ('roomStatuses.' + a.status | transloco) } }}
              </button>
            }
          </div>
        </div>
      }
    </app-modal-base>
  `,
})
export class RoomMapPageComponent {
  private pms = inject(PmsService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected readonly actions = ACTIONS;
  protected active = signal<Room | null>(null);

  protected readonly floors = computed(() => roomsByFloor(this.pms.rooms()));
  protected readonly counts = computed(() => countRoomsByStatus(this.pms.rooms()));
  protected readonly activeType = computed(() => {
    const a = this.active();
    return a ? roomTypeById(this.pms.roomTypes(), a.roomTypeId) : undefined;
  });

  protected apply(status: RoomStatus): void {
    const a = this.active();
    if (!a) return;
    this.pms.setRoomStatus(a.id, status);
    this.ui.notifySuccess(this.transloco.translate('roomMap.statusUpdated', { number: a.number }));
    this.active.set(null);
  }

  protected roomTypeName = (id: number) => roomTypeById(this.pms.roomTypes(), id)?.name ?? '';
}
