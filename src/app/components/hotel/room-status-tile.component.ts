import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import type { Room, RoomStatus } from '@app/core/data/types';

// Tailwind classes per room status — color-coded tiles for the room map.
const TILE: Record<RoomStatus, string> = {
  livre: 'border-success-200 bg-success-50 text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-400',
  ocupado: 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300',
  limpeza: 'border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-400',
  manutencao: 'border-error-200 bg-error-50 text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400',
  reservado: 'border-gray-200 bg-gray-100 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

const DOT: Record<RoomStatus, string> = {
  livre: 'bg-success-500',
  ocupado: 'bg-brand-500',
  limpeza: 'bg-warning-500',
  manutencao: 'bg-error-500',
  reservado: 'bg-gray-400',
};

const ICON: Record<RoomStatus, string> = {
  livre: 'bed',
  ocupado: 'users',
  limpeza: 'sparkles',
  manutencao: 'wrench',
  reservado: 'calendar',
};

@Component({
  selector: 'app-room-status-tile',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="picked.emit(room())"
      [title]="tooltip()"
      [class]="
        'flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition hover:shadow-theme-md focus-ring ' +
        tileClass()
      "
    >
      <div class="flex w-full items-center justify-between">
        <span class="text-sm font-bold">{{ room().number }}</span>
        <app-icon [name]="iconName()" [size]="15" />
      </div>
      <span class="truncate text-[11px] opacity-80">{{ typeName() }}</span>
    </button>
  `,
})
export class RoomStatusTileComponent {
  private transloco = inject(TranslocoService);
  readonly room = input.required<Room>();
  readonly typeName = input.required<string>();
  readonly picked = output<Room>();

  protected readonly tileClass = computed(() => TILE[this.room().status]);
  protected readonly iconName = computed(() => ICON[this.room().status]);
  protected readonly tooltip = computed(
    () =>
      `${this.room().number} · ${this.typeName()} · ${this.transloco.translate('roomStatuses.' + this.room().status)}`
  );
}

@Component({
  selector: 'app-status-legend',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      @for (s of statuses; track s) {
        <span class="inline-flex items-center gap-2 text-xs text-body">
          <span [class]="'h-3 w-3 rounded-full ' + dot(s)"></span>
          {{ 'roomStatuses.' + s | transloco }}
        </span>
      }
    </div>
  `,
})
export class StatusLegendComponent {
  protected readonly statuses: RoomStatus[] = ['livre', 'ocupado', 'reservado', 'limpeza', 'manutencao'];
  protected dot = (s: RoomStatus) => DOT[s];
}
