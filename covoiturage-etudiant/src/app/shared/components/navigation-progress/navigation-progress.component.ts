import { Component, inject } from '@angular/core';
import { NavigationService } from '../../../core/services/navigation.service';

/** Barre de chargement affichée pendant une navigation (événements du routeur). */
@Component({
  selector: 'app-navigation-progress',
  templateUrl: './navigation-progress.component.html',
})
export class NavigationProgressComponent {
  protected readonly nav = inject(NavigationService);
}
