import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Booking, BookingRequest, NewBooking } from '../models/booking.model';
import { Ride } from '../models/ride.model';
import { NotificationService } from './notification.service';
import { RideService } from './ride.service';

/**
 * Un service qui consomme d'autres services (diapo 114) :
 * BookingService -> RideService (met à jour les places) + NotificationService (toasts).
 */
@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly rideService = inject(RideService);
  private readonly notif = inject(NotificationService);
  private readonly url = `${API_URL}/bookings`;

  readonly bookings = signal<Booking[]>([]);
  readonly totalSeats = computed(() => this.bookings().reduce((sum, b) => sum + b.seats, 0));
  readonly totalPaid = computed(() => this.bookings().reduce((sum, b) => sum + b.seats * b.unitPrice, 0));

  load(): void {
    this.http.get<Booking[]>(this.url).subscribe({
      next: (list) => this.bookings.set(list),
      error: () => this.notif.error('Impossible de charger les réservations.'),
    });
  }

  /** Crée la réservation puis décrémente les places du trajet. */
  book(ride: Ride, request: BookingRequest): Observable<Booking> {
    if (request.seats < 1 || request.seats > ride.seats) {
      this.notif.error(`Il reste seulement ${ride.seats} place(s) sur ce trajet.`);
      return throwError(() => new Error('Nombre de places invalide'));
    }

    const body: NewBooking = {
      rideId: ride.id,
      from: ride.from,
      to: ride.to,
      date: ride.date,
      unitPrice: ride.price,
      passenger: request.passenger,
      phone: request.phone,
      seats: request.seats,
      createdAt: new Date().toISOString(),
    };

    return this.http.post<Booking>(this.url, body).pipe(
      switchMap((booking) =>
        this.rideService.update(ride.id, { seats: ride.seats - request.seats }).pipe(map(() => booking)),
      ),
      tap((booking) => {
        this.bookings.update((list) => [...list, booking]);
        this.notif.success(`Réservation confirmée : ${booking.from} → ${booking.to}`);
      }),
      catchError((err) => {
        this.notif.error('La réservation a échoué. Réessaie dans un instant.');
        return throwError(() => err);
      }),
    );
  }

  /** Supprime la réservation et rend les places au trajet (s'il existe encore). */
  cancel(booking: Booking): Observable<unknown> {
    return this.rideService.getById(booking.rideId).pipe(
      switchMap((ride) =>
        this.rideService.update(ride.id, {
          seats: Math.min(ride.totalSeats, ride.seats + booking.seats),
        }),
      ),
      catchError(() => of(null)), // le trajet a pu être supprimé entre-temps
      switchMap(() => this.http.delete(`${this.url}/${booking.id}`)),
      tap(() => {
        this.bookings.update((list) => list.filter((b) => b.id !== booking.id));
        this.notif.info('Réservation annulée.');
      }),
    );
  }
}
