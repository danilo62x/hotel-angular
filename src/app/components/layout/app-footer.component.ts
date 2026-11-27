import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-footer-bar',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10">
      <div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <p class="text-xs text-muted">© {{ year }} {{ 'brand' | transloco }}. {{ 'footer.rights' | transloco }}</p>
        <div class="flex items-center gap-4 text-xs text-muted">
          <a href="#" class="hover:text-brand-500">{{ 'footer.privacy' | transloco }}</a>
          <a href="#" class="hover:text-brand-500">{{ 'footer.terms' | transloco }}</a>
        </div>
      </div>
    </footer>
  `,
})
export class AppFooterComponent {
  protected readonly year = new Date().getFullYear();
}
