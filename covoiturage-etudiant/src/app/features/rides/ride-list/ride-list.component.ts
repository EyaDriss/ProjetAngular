import { Component, DestroyRef, OnInit, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, map } from 'rxjs';
import { Ride } from '../../../core/models/ride.model';
import { RideService } from '../../../core/services/ride.service';
import { TUNISIAN_CITIES } from '../../../core/config/api.config';
import { RideCardComponent } from '../ride-card/ride-card.component';

type SortKey = 'date' | 'price' | 'seats';

const toSortKey = (value: string | null): SortKey => (value === 'price' || value === 'seats' ? value : 'date');

const normalize = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();

@Component({
  selector: 'app-ride-list',
  imports: [ReactiveFormsModule, RouterLink, RideCardComponent],
  templateUrl: './ride-list.component.html',
})
export class RideListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly rideService = inject(RideService);
  protected readonly cities = TUNISIAN_CITIES;

  // Query params : les filtres sont lus dans l'URL, ex. /rides?from=Sfax&sort=price&available=true
  private readonly query = this.route.snapshot.queryParamMap;

  protected readonly filters = this.fb.nonNullable.group({
    from: this.query.get('from') ?? '',
    to: this.query.get('to') ?? '',
    sort: toSortKey(this.query.get('sort')),
    onlyAvailable: this.query.get('available') === 'true',
  });

  // RxJS : on attend 250 ms après la dernière frappe, puis on convertit le flux en signal.
  private readonly filterValues = toSignal(
    this.filters.valueChanges.pipe(
      debounceTime(250),
      map(() => this.filters.getRawValue()),
    ),
    { initialValue: this.filters.getRawValue() },
  );

  protected readonly visibleRides = computed<Ride[]>(() => {
    const { from, to, sort, onlyAvailable } = this.filterValues();
    const wantedFrom = normalize(from);
    const wantedTo = normalize(to);

    return this.rideService
      .rides()
      .filter((r) => normalize(r.from).includes(wantedFrom))
      .filter((r) => normalize(r.to).includes(wantedTo))
      .filter((r) => !onlyAvailable || r.seats > 0)
      .sort((a, b) => {
        switch (sort) {
          case 'price':
            return a.price - b.price;
          case 'seats':
            return b.seats - a.seats;
          default:
            return a.date.localeCompare(b.date);
        }
      });
  });

  ngOnInit(): void {
    this.rideService.load();
    // ... et ils sont réécrits dans l'URL quand l'utilisateur les modifie (lien partageable).
    this.filters.valueChanges
      .pipe(debounceTime(250), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.syncUrl());
  }

  protected onReserve(ride: Ride): void {
    this.router.navigate(['/rides', ride.id]);
  }

  protected resetFilters(): void {
    this.filters.reset({ from: '', to: '', sort: 'date', onlyAvailable: false });
  }

  /** Une valeur `null` retire le paramètre de l'URL. */
  private syncUrl(): void {
    const { from, to, sort, onlyAvailable } = this.filters.getRawValue();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        from: from || null,
        to: to || null,
        sort: sort === 'date' ? null : sort,
        available: onlyAvailable ? 'true' : null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
