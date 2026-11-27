import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import type { ReservationStatus, RoomStatus } from '@app/core/data/types';

type BadgeColor = 'brand' | 'success' | 'warning' | 'error' | 'gray';

export const RESERVATION_COLOR: Record<ReservationStatus, BadgeColor> = {
  confirmada: 'brand',
  checkin: 'success',
  checkout: 'gray',
  cancelada: 'error',
  noshow: 'warning',
};

export const ROOM_COLOR: Record<RoomStatus, BadgeColor> = {
  livre: 'success',
  ocupado: 'brand',
  limpeza: 'warning',
  manutencao: 'error',
  reservado: 'gray',
};

@Component({
  selector: 'app-reservation-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="color()" [dot]="true">{{ 'reservationStatuses.' + status() | transloco }}</app-badge>
  `,
})
export class ReservationStatusPillComponent {
  readonly status = input.required<ReservationStatus>();
  protected readonly color = computed(() => RESERVATION_COLOR[this.status()]);
}

@Component({
  selector: 'app-room-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="color()" [dot]="true">{{ 'roomStatuses.' + status() | transloco }}</app-badge>
  `,
})
export class RoomStatusPillComponent {
  readonly status = input.required<RoomStatus>();
  protected readonly color = computed(() => ROOM_COLOR[this.status()]);
}
