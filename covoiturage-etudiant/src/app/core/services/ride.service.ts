import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { NewRide, Ride } from '../models/ride.model';

/**
 * Service HTTP + état partagé des trajets.
 * `providedIn: 'root'` => une seule instance pour toute l'application :
 * la liste, le détail, le tableau conducteur et la navbar voient les mêmes données.
 */
@Injectable({ providedIn: 'root' })
export class RideService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/rides`;

  readonly rides = signal<Ride[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly availableCount = computed(() => this.rides().filter((r) => r.seats > 0).length);

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Ride[]>(this.url).subscribe({
      next: (rides) => {
        this.rides.set(rides);
        this.loading.set(false);
      },
      error: () => {
        this.error.set("Impossible de joindre l'API. Lance « npm run api » dans un second terminal.");
        this.loading.set(false);
      },
    });
  }

  getById(id: number): Observable<Ride> {
    return this.http.get<Ride>(`${this.url}/${id}`);
  }

  /** Requête filtrée : json-server comprend `?from=Sfax`. */
  getByDeparture(city: string): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.url, { params: { from: city } });
  }

  create(ride: NewRide): Observable<Ride> {
    return this.http
      .post<Ride>(this.url, ride)
      .pipe(tap((created) => this.rides.update((list) => [...list, created])));
  }

  update(id: number, patch: Partial<Ride>): Observable<Ride> {
    return this.http
      .patch<Ride>(`${this.url}/${id}`, patch)
      .pipe(tap((updated) => this.rides.update((list) => list.map((r) => (r.id === id ? updated : r)))));
  }

  remove(id: number): Observable<unknown> {
    return this.http
      .delete(`${this.url}/${id}`)
      .pipe(tap(() => this.rides.update((list) => list.filter((r) => r.id !== id))));
  }
}
