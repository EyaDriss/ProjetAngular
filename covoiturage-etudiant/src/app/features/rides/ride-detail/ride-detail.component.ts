import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';
import { Booking } from '../../../core/models/booking.model';
import { Ride } from '../../../core/models/ride.model';
import { RideService } from '../../../core/services/ride.service';
import { InitialsPipe } from '../../../shared/pipes/initials.pipe';
import { PriceTndPipe } from '../../../shared/pipes/price-tnd.pipe';
import { TimeUntilPipe } from '../../../shared/pipes/time-until.pipe';
import { BookingFormComponent } from '../../bookings/booking-form/booking-form.component';
import { SeatsBadgeComponent } from '../seats-badge/seats-badge.component';

@Component({
  selector: 'app-ride-detail',
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    InitialsPipe,
    PriceTndPipe,
    TimeUntilPipe,
    SeatsBadgeComponent,
    BookingFormComponent,
  ],
  templateUrl: './ride-detail.component.html',
})
export class RideDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly rideService = inject(RideService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly ride = signal<Ride | null>(null);
  protected readonly notFound = signal(false);
  protected similar$: Observable<Ride[]> | null = null;

  ngOnInit(): void {
    // Le resolver (rideResolver) a chargé le trajet avant l'affichage : il arrive dans route.data.
    // route.data émet à nouveau quand on passe d'un trajet à un autre (même composant réutilisé).
    this.route.data
      .pipe(
        map((data) => (data['ride'] ?? null) as Ride | null),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((ride) => {
        this.ride.set(ride);
        this.notFound.set(ride === null);
        this.similar$ = ride
          ? this.rideService.getByDeparture(ride.from).pipe(map((list) => list.filter((r) => r.id !== ride.id)))
          : null;
      });
  }

  /** Réception de l'événement émis par BookingForm (output). */
  protected onBooked(booking: Booking): void {
    this.ride.update((r) => (r ? { ...r, seats: r.seats - booking.seats } : r));
  }
}
