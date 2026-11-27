import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService, DEMO_CREDENTIALS } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { AuthShellComponent } from './auth-shell.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslocoModule, IconComponent, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell [title]="'auth.loginTitle' | transloco" [subtitle]="'auth.loginSubtitle' | transloco">
      <form (submit)="onSubmit($event)" class="space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium text-heading" for="email">{{ 'auth.email' | transloco }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="mail" [size]="18" />
            </span>
            <input
              id="email"
              type="email"
              required
              [ngModel]="email()"
              (ngModelChange)="email.set($event)"
              name="email"
              placeholder="recepcao@hotel.com"
              class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-heading" for="password">{{ 'auth.password' | transloco }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="lock" [size]="18" />
            </span>
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              required
              [ngModel]="password()"
              (ngModelChange)="password.set($event)"
              name="password"
              placeholder="••••••••"
              class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-10 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              (click)="showPassword.set(!showPassword())"
            >
              <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="18" />
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between text-sm">
          <label class="flex items-center gap-2 text-body">
            <input type="checkbox" [ngModel]="remember()" (ngModelChange)="remember.set($event)" name="remember" class="h-4 w-4 rounded border-themed accent-brand-500" />
            {{ 'auth.remember' | transloco }}
          </label>
          <a routerLink="/esqueci-senha" class="font-medium text-brand-500 hover:text-brand-600">{{ 'auth.forgot' | transloco }}</a>
        </div>

        <button
          type="submit"
          [disabled]="loading()"
          class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          @if (loading()) {
            <span class="flex items-center gap-2">
              <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
              {{ 'auth.loggingIn' | transloco }}
            </span>
          } @else {
            {{ 'auth.loginCta' | transloco }}
          }
        </button>

        @if (error()) {
          <p class="rounded-lg bg-error-50 px-4 py-2 text-center text-sm text-error-600 dark:bg-error-500/15 dark:text-error-500">{{ error() }}</p>
        }
      </form>

      <div class="mt-6 rounded-lg border border-dashed border-themed bg-gray-50/60 p-3 text-xs text-muted dark:bg-gray-900/40">
        <p class="font-medium text-body">{{ 'auth.demoTitle' | transloco }}</p>
        <p>{{ demo.email }} / {{ demo.password }}</p>
        <p class="mt-0.5">{{ 'auth.demoHint' | transloco }}</p>
      </div>

      <span footer>
        {{ 'auth.noAccount' | transloco }}
        <a routerLink="/registro" class="font-medium text-brand-500 hover:text-brand-600">{{ 'auth.registerCta' | transloco }}</a>
      </span>
    </app-auth-shell>
  `,
})
export class LoginPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);

  protected readonly demo = DEMO_CREDENTIALS;
  protected email = signal(DEMO_CREDENTIALS.email);
  protected password = signal(DEMO_CREDENTIALS.password);
  protected showPassword = signal(false);
  protected remember = signal(true);
  protected loading = signal(false);
  protected error = signal('');

  protected async onSubmit(e: Event): Promise<void> {
    e.preventDefault();
    this.error.set('');
    this.loading.set(true);
    const ok = await this.auth.login(this.email(), this.password());
    this.loading.set(false);
    if (!ok) {
      this.error.set(this.transloco.translate('auth.loginError'));
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('auth.loginSuccess'));
    const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/app';
    this.router.navigateByUrl(redirect);
  }
}
