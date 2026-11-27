import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="grid gap-8 lg:grid-cols-4">
          <div class="max-w-sm">
            <a routerLink="/" class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <app-icon name="concierge-bell" [size]="18" />
              </span>
              <span class="text-lg font-bold text-heading">{{ 'brand' | transloco }}</span>
            </a>
            <p class="mt-4 text-sm text-muted">{{ 'footer.tagline' | transloco }}</p>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-heading">{{ 'footer.explore' | transloco }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/quartos" class="text-muted transition hover:text-brand-600">{{ 'nav.rooms' | transloco }}</a></li>
              <li><a routerLink="/comodidades" class="text-muted transition hover:text-brand-600">{{ 'nav.amenities' | transloco }}</a></li>
              <li><a routerLink="/login" class="text-muted transition hover:text-brand-600">{{ 'nav.login' | transloco }}</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-heading">{{ 'footer.company' | transloco }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/sobre" class="text-muted transition hover:text-brand-600">{{ 'nav.about' | transloco }}</a></li>
              <li><a routerLink="/contato" class="text-muted transition hover:text-brand-600">{{ 'nav.contact' | transloco }}</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-heading">{{ 'footer.legal' | transloco }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a href="#" class="text-muted transition hover:text-brand-600">{{ 'footer.privacy' | transloco }}</a></li>
              <li><a href="#" class="text-muted transition hover:text-brand-600">{{ 'footer.terms' | transloco }}</a></li>
            </ul>
          </div>
        </div>
        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p class="text-xs text-muted">© {{ year }} {{ 'brand' | transloco }}. {{ 'footer.rights' | transloco }}</p>
          <div class="flex items-center gap-3">
            @for (icon of socials; track icon) {
              <a
                href="#"
                [attr.aria-label]="icon"
                class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <app-icon [name]="icon" [size]="16" />
              </a>
            }
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class PublicFooterComponent {
  protected readonly year = new Date().getFullYear();
  protected readonly socials = ['github', 'slack', 'globe'];
}
