import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BookingService } from '../../../core/services/booking.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent implements OnInit {
  protected readonly bookingService = inject(BookingService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly links = [
    { path: '/rides', label: 'Trajets' },
    { path: '/my-bookings', label: 'Mes réservations' },
    { path: '/driver', label: 'Espace conducteur' },
  ];

  ngOnInit(): void {
    // Le badge « réservations » lit le même signal que la page Mes réservations.
    this.bookingService.load();
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/rides']);
  }
}
