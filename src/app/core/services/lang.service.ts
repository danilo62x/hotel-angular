import { Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

/**
 * Exposes the active Transloco language as a signal so currency/date formatters
 * inside `computed()` recompute when the user switches language.
 */
@Injectable({ providedIn: 'root' })
export class LangService {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
