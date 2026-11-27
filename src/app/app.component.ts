import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiService } from '@app/core/services/ui.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<router-outlet />`,
})
export class AppComponent implements OnInit {
  private ui = inject(UiService);

  ngOnInit(): void {
    this.ui.applyTheme();
    document.title = 'Hotel — Reservas & PMS';
  }
}
