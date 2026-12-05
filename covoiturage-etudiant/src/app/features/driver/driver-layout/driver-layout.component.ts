import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/** Composant parent des routes enfants /driver/* (router-outlet imbriqué). */
@Component({
  selector: 'app-driver-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './driver-layout.component.html',
})
export class DriverLayoutComponent {
  protected readonly auth = inject(AuthService);
}
