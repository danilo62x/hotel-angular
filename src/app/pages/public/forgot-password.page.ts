import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { AuthShellComponent } from './auth-shell.component';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslocoModule, IconComponent, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell [title]="'auth.forgotTitle' | transloco" [subtitle]="'auth.forgotSubtitle' | transloco">
      @if (sent()) {
        <div class="flex flex-col items-center py-4 text-center">
          <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
            <app-icon name="check-circle" [size]="28" />
          </span>
          <p class="mt-4 text-sm text-body">{{ 'auth.resetSent' | transloco }}</p>
        </div>
      } @else {
        <form (submit)="onSubmit($event)" class="space-y-5">
          <div>
            <label class="mb-2 block text-sm font-medium text-heading">{{ 'auth.email' | transloco }}</label>
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="mail" [size]="18" /></span>
              <input
                type="email"
                required
                [ngModel]="email()"
                (ngModelChange)="email.set($event)"
                name="email"
                placeholder="seu@email.com"
                class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
              />
            </div>
          </div>
          <button type="submit" class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring">
            {{ 'auth.sendLink' | transloco }}
          </button>
        </form>
      }

      <a footer routerLink="/login" class="font-medium text-brand-500 hover:text-brand-600">← {{ 'auth.backToLogin' | transloco }}</a>
    </app-auth-shell>
  `,
})
export class ForgotPasswordPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected email = signal('');
  protected sent = signal(false);

  protected onSubmit(e: Event): void {
    e.preventDefault();
    this.sent.set(true);
    this.ui.notifySuccess(this.transloco.translate('auth.resetSent'));
  }
}
