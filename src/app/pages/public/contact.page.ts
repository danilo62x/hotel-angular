import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <h1 class="text-title-sm font-bold text-heading">{{ 'contact.title' | transloco }}</h1>
        <p class="mt-2 text-muted">{{ 'contact.subtitle' | transloco }}</p>
      </div>

      <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
        <form (submit)="onSubmit($event)" class="rounded-2xl border border-themed surface-card p-6">
          <h2 class="text-lg font-semibold text-heading">{{ 'contact.formTitle' | transloco }}</h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <input required [class]="inputCls" [placeholder]="'contactForm.name' | transloco" />
            <input required type="email" [class]="inputCls" [placeholder]="'contactForm.email' | transloco" />
          </div>
          <input [class]="inputCls + ' mt-4'" [placeholder]="'contactForm.phone' | transloco" />
          <textarea rows="5" [class]="inputCls + ' mt-4'" [placeholder]="'contactForm.message' | transloco"></textarea>
          <button type="submit" class="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
            <app-icon name="mail" [size]="16" /> {{ 'contactForm.send' | transloco }}
          </button>
        </form>

        <aside class="space-y-4">
          <div class="rounded-2xl border border-themed surface-card p-6">
            <h2 class="mb-4 text-lg font-semibold text-heading">{{ 'contact.infoTitle' | transloco }}</h2>
            <ul class="space-y-4">
              @for (i of info; track i.label) {
                <li class="flex items-start gap-3">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <app-icon [name]="i.icon" [size]="18" />
                  </span>
                  <div>
                    <p class="text-xs text-muted">{{ i.label | transloco }}</p>
                    <p class="text-sm font-medium text-heading">{{ i.value | transloco }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
        </aside>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected readonly inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body';
  protected readonly info = [
    { icon: 'map-pin', label: 'contact.address', value: 'contact.addressValue' },
    { icon: 'phone', label: 'contact.phone', value: 'contact.phoneValue' },
    { icon: 'mail', label: 'contact.email', value: 'contact.emailValue' },
    { icon: 'clock', label: 'contact.hours', value: 'contact.hoursValue' },
  ];

  protected onSubmit(e: Event): void {
    e.preventDefault();
    this.ui.notifySuccess(this.transloco.translate('contactForm.success'));
    (e.target as HTMLFormElement).reset();
  }
}
