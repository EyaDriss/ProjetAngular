import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ride } from '../../../core/models/ride.model';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { RideService } from '../../../core/services/ride.service';
import { PriceTndPipe } from '../../../shared/pipes/price-tnd.pipe';
import { SeatsLeftPipe } from '../../../shared/pipes/seats-left.pipe';

@Component({
  selector: 'app-driver-rides',
  imports: [DatePipe, RouterLink, PriceTndPipe, SeatsLeftPipe],
  templateUrl: './driver-rides.component.html',
})
export class DriverRidesComponent implements OnInit {
  protected readonly rideService = inject(RideService);
  private readonly notif = inject(NotificationService);
  private readonly auth = inject(AuthService);

  /** Relation Driver 1 → N Ride : on ne garde que les trajets du conducteur connecté. */
  protected readonly myRides = computed(() =>
    this.rideService.rides().filter((r) => r.driverId === this.auth.currentDriver()?.id),
  );

  protected readonly bookedSeats = computed(() =>
    this.myRides().reduce((sum, r) => sum + (r.totalSeats - r.seats), 0),
  );
  protected readonly revenue = computed(() =>
    this.myRides().reduce((sum, r) => sum + (r.totalSeats - r.seats) * r.price, 0),
  );

  ngOnInit(): void {
    this.rideService.load();
  }

  protected remove(ride: Ride): void {
    if (confirm(`Supprimer le trajet ${ride.from} → ${ride.to} ?`)) {
      this.rideService.remove(ride.id).subscribe({
        next: () => this.notif.success('Trajet supprimé.'),
        error: () => this.notif.error('Suppression impossible.'),
      });
    }
  }
}
