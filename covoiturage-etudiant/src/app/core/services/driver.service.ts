import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Driver } from '../models/driver.model';

/** Service HTTP des conducteurs : alimente les listes déroulantes (login, formulaire de trajet). */
@Injectable({ providedIn: 'root' })
export class DriverService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/drivers`;

  readonly drivers = signal<Driver[]>([]);

  getAll(): Observable<Driver[]> {
    return this.http.get<Driver[]>(this.url).pipe(tap((list) => this.drivers.set(list)));
  }
}
