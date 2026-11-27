import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { UiService } from '@app/core/services/ui.service';
import { AuthService } from '@app/core/services/auth.service';
import { IconComponent } from '../ui/icon-base.component';

interface NavItem {
  to: string;
  labelKey: string;
  icon: string;
  end?: boolean;
}

const SECTIONS: { titleKey: string; items: NavItem[] }[] = [
  {
    titleKey: 'appNav.main',
    items: [{ to: '/app', labelKey: 'appNav.dashboard', icon: 'dashboard', end: true }],
  },
  {
    titleKey: 'appNav.frontdesk',
    items: [
      { to: '/app/reservas', labelKey: 'appNav.reservations', icon: 'calendar' },
      { to: '/app/mapa', labelKey: 'appNav.roomMap', icon: 'grid' },
      { to: '/app/checkin', labelKey: 'appNav.checkin', icon: 'key' },
      { to: '/app/hospedes', labelKey: 'appNav.guests', icon: 'users' },
    ],
  },
  {
    titleKey: 'appNav.revenue',
    items: [{ to: '/app/tarifas', labelKey: 'appNav.rates', icon: 'tag' }],
  },
  {
    titleKey: 'appNav.account',
    items: [{ to: '/app/configuracoes', labelKey: 'appNav.settings', icon: 'settings' }],
  },
];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      [style.width]="widthStyle()"
      [class]="
        'surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-[transform,width] duration-300 lg:static lg:translate-x-0 ' +
        (ui.sidebarMobileOpen() ? 'translate-x-0' : '-translate-x-full')
      "
    >
      <div [class]="'flex items-center pt-7 pb-6 ' + (ui.sidebarCollapsed() ? 'justify-center' : 'justify-between')">
        <a routerLink="/app" class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">
            <app-icon name="concierge-bell" [size]="18" />
          </span>
          @if (!ui.sidebarCollapsed()) {
            <span data-brand-text class="text-lg font-semibold">{{ 'brand' | transloco }}</span>
          }
        </a>
        @if (!ui.sidebarCollapsed()) {
          <button
            type="button"
            class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex"
            (click)="ui.toggleSidebar()"
            [title]="'appNav.collapse' | transloco"
          >
            <app-icon name="chevron-right" [size]="14" class="rotate-180" />
          </button>
        }
      </div>

      <div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">
        @for (section of sections; track section.titleKey) {
          <nav>
            @if (!ui.sidebarCollapsed()) {
              <h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">{{ section.titleKey | transloco }}</h3>
            }
            <ul class="flex flex-col gap-1">
              @for (item of section.items; track item.to) {
                <li>
                  <a
                    [routerLink]="item.to"
                    routerLinkActive="is-sidebar-active"
                    [routerLinkActiveOptions]="{ exact: !!item.end }"
                    #rla="routerLinkActive"
                    [class]="navLinkClass(rla.isActive)"
                    [title]="ui.sidebarCollapsed() ? (item.labelKey | transloco) : null"
                    (click)="ui.toggleSidebarMobile(false)"
                  >
                    <app-icon [name]="item.icon" [size]="20" />
                    @if (!ui.sidebarCollapsed()) { <span class="flex-1">{{ item.labelKey | transloco }}</span> }
                  </a>
                </li>
              }
            </ul>
          </nav>
        }
      </div>

      <div class="mt-auto space-y-3 border-t border-themed py-4">
        @if (!ui.sidebarCollapsed()) {
          <div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10">
            <p class="text-xs font-medium text-muted">{{ 'appNav.proTitle' | transloco }}</p>
            <p class="mt-0.5 text-sm font-semibold text-heading">{{ 'appNav.proDesc' | transloco }}</p>
            <a
              routerLink="/app/tarifas"
              class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600"
            >
              {{ 'appNav.viewRates' | transloco }}
            </a>
          </div>
        }
        <button
          type="button"
          [class]="navLinkClass(false)"
          [title]="ui.sidebarCollapsed() ? ('appNav.logout' | transloco) : null"
          (click)="logout()"
        >
          <app-icon name="logout" [size]="20" />
          @if (!ui.sidebarCollapsed()) { <span>{{ 'appNav.logout' | transloco }}</span> }
        </button>
      </div>
    </aside>
  `,
})
export class AppSidebarComponent {
  protected ui = inject(UiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  protected readonly sections = SECTIONS;
  protected readonly widthStyle = computed(() => (this.ui.sidebarCollapsed() ? '90px' : '280px'));

  protected navLinkClass(active: boolean): string {
    return (
      'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ' +
      (this.ui.sidebarCollapsed() ? 'justify-center ' : '') +
      (active ? 'is-sidebar-active' : 'is-sidebar-inactive')
    );
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
