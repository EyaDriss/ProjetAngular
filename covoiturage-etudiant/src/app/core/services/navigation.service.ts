import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  NavigationStart,
  Router,
} from '@angular/router';
import { NotificationService } from './notification.service';

/**
 * Observe les événements du routeur (TP7) :
 * NavigationStart -> chargement en cours ; NavigationEnd / Cancel / Error / Skipped -> fin.
 */
@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly router = inject(Router);
  private readonly notif = inject(NotificationService);

  readonly navigating = signal(false);
  readonly currentUrl = signal(this.router.url);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.navigating.set(true);
      } else if (event instanceof NavigationEnd) {
        this.navigating.set(false);
        this.currentUrl.set(event.urlAfterRedirects);
      } else if (event instanceof NavigationError) {
        this.navigating.set(false);
        this.notif.error("Impossible d'ouvrir cette page.");
      } else if (event instanceof NavigationCancel || event instanceof NavigationSkipped) {
        this.navigating.set(false);
      }
    });
  }
}
