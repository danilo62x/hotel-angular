import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PublicNavbarComponent } from './public-navbar.component';
import { PublicFooterComponent } from './public-footer.component';
import { ToastStackComponent } from '../ui/toast-stack.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, PublicNavbarComponent, PublicFooterComponent, ToastStackComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col" [style.backgroundColor]="'var(--tx-body-bg)'">
      <app-public-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-public-footer />
      <app-toast-stack />
    </div>
  `,
})
export class PublicLayoutComponent {}
