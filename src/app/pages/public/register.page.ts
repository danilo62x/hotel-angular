import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { AuthShellComponent } from './auth-shell.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslocoModule, IconComponent, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell [title]="'auth.registerTitle' | transloco" [subtitle]="'auth.registerSubtitle' | transloco">
      <form (submit)="onSubmit($event)" class="space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ 'auth.name' | transloco }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="user" [size]="18" /></span>
            <input type="text" required [ngModel]="name()" (ngModelChange)="name.set($event)" name="name" placeholder="Seu nome" [class]="inputCls" />
          </div>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ 'auth.email' | transloco }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="mail" [size]="18" /></span>
            <input type="email" required [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" placeholder="seu@email.com" [class]="inputCls" />
          </div>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ 'auth.password' | transloco }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="lock" [size]="18" /></span>
            <input type="password" required [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" placeholder="••••••••" [class]="inputCls" />
          </div>
        </div>
        <button
          type="submit"
          [disabled]="loading()"
          class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
        >
          {{ loading() ? ('auth.loggingIn' | transloco) : ('auth.registerCta' | transloco) }}
        </button>
      </form>

      <span footer>
        {{ 'auth.hasAccount' | transloco }}
        <a routerLink="/login" class="font-medium text-brand-500 hover:text-brand-600">{{ 'auth.loginCta' | transloco }}</a>
      </span>
    </app-auth-shell>
  `,
})
export class RegisterPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  protected readonly inputCls =
    'h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900';

  protected name = signal('');
  protected email = signal('');
  protected password = signal('');
  protected loading = signal(false);

  protected async onSubmit(e: Event): Promise<void> {
    e.preventDefault();
    this.loading.set(true);
    const ok = await this.auth.register(this.name(), this.email(), this.password());
    this.loading.set(false);
    if (ok) {
      this.ui.notifySuccess(this.transloco.translate('auth.registerSuccess'));
      this.router.navigate(['/app']);
    }
  }
}
