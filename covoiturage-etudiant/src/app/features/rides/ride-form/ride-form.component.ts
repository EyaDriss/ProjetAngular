import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TUNISIAN_CITIES } from '../../../core/config/api.config';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { NewRide, Ride } from '../../../core/models/ride.model';
import { AuthService } from '../../../core/services/auth.service';
import { DriverService } from '../../../core/services/driver.service';
import { NotificationService } from '../../../core/services/notification.service';
import { RideService } from '../../../core/services/ride.service';
import { differentCitiesValidator, futureDateValidator } from '../../../shared/validators/ride.validators';

/**
 * Formulaire REACTIVE (TP6) : FormBuilder, FormGroup, Validators + validators personnalisés.
 * Il relie deux entités : le trajet (Ride) et son conducteur (Driver, liste déroulante).
 * Le même composant sert à créer (/driver/add) et à modifier (/driver/edit/:id).
 * Il implémente HasUnsavedChanges : le guard canDeactivate l'utilise avant de quitter la page.
 */
@Component({
  selector: 'app-ride-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './ride-form.component.html',
})
export class RideFormComponent implements OnInit, HasUnsavedChanges {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly rideService = inject(RideService);
  private readonly driverService = inject(DriverService);
  private readonly auth = inject(AuthService);
  private readonly notif = inject(NotificationService);

  protected readonly cities = TUNISIAN_CITIES;
  protected readonly drivers = this.driverService.drivers;
  protected readonly saving = signal(false);
  protected readonly editingRide = signal<Ride | null>(null);
  private saved = false;

  protected readonly form = this.fb.nonNullable.group(
    {
      from: ['', [Validators.required, Validators.minLength(2)]],
      to: ['', [Validators.required, Validators.minLength(2)]],
      date: ['', [Validators.required, futureDateValidator]],
      seats: [3, [Validators.required, Validators.min(1), Validators.max(8)]],
      price: [10, [Validators.required, Validators.min(1), Validators.max(200)]],
      // 0 = « Choisir un conducteur » ; sinon id d'un Driver.
      driverId: [0, [Validators.required, Validators.min(1)]],
      notes: ['', [Validators.maxLength(120)]],
    },
    { validators: differentCitiesValidator },
  );

  private readonly driverIdValue = toSignal(this.form.controls.driverId.valueChanges, {
    initialValue: this.form.controls.driverId.value,
  });
  protected readonly selectedDriver = computed(() => this.drivers().find((d) => d.id === this.driverIdValue()));

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      // Le resolver (rideResolver) a déjà chargé le trajet ; sans resolver on le charge ici.
      const preloaded = this.route.snapshot.data['ride'] as Ride | null | undefined;
      if (preloaded) {
        this.applyRide(preloaded);
      } else if (preloaded === null) {
        this.rideNotFound();
      } else {
        this.rideService.getById(Number(id)).subscribe({
          next: (ride) => this.applyRide(ride),
          error: () => this.rideNotFound(),
        });
      }
    } else {
      const me = this.auth.currentDriver();
      if (me) {
        this.form.patchValue({ driverId: me.id });
      }
    }
  }

  protected get isEdit(): boolean {
    return this.route.snapshot.paramMap.has('id');
  }

  /** Utilisé par unsavedChangesGuard (canDeactivate). */
  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.saved;
  }

  /** Affiche l'erreur d'un champ seulement s'il a été touché. */
  protected invalid(name: string): boolean {
    const control: AbstractControl | null = this.form.get(name);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  protected hasError(name: string, error: string): boolean {
    return this.invalid(name) && !!this.form.get(name)?.hasError(error);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const current = this.editingRide();

    // On recopie le nom et le téléphone du conducteur choisi dans le trajet.
    const driver = this.drivers().find((d) => d.id === value.driverId);
    const driverName = driver?.name ?? current?.driver;
    const phone = driver?.phone ?? current?.phone;
    if (!driverName || !phone) {
      this.notif.error('Conducteur introuvable. Recharge la page.');
      return;
    }

    this.saving.set(true);
    const { seats, ...rest } = value;
    const common = { ...rest, driver: driverName, phone, totalSeats: seats };

    if (current) {
      // Si la capacité change, on ajuste les places restantes sans passer sous 0.
      const remaining = Math.max(0, current.seats + (seats - current.totalSeats));
      this.rideService.update(current.id, { ...common, seats: remaining }).subscribe({
        next: () => this.done('Trajet modifié.'),
        error: () => this.failed(),
      });
    } else {
      const ride: NewRide = { ...common, seats };
      this.rideService.create(ride).subscribe({
        next: () => this.done('Trajet publié.'),
        error: () => this.failed(),
      });
    }
  }

  protected reset(): void {
    const current = this.editingRide();
    if (current) {
      this.form.reset(this.valuesOf(current));
    } else {
      this.form.reset({ driverId: this.auth.currentDriver()?.id ?? 0 });
    }
  }

  private applyRide(ride: Ride): void {
    this.editingRide.set(ride);
    this.form.patchValue(this.valuesOf(ride));
  }

  private valuesOf(ride: Ride) {
    return {
      from: ride.from,
      to: ride.to,
      date: ride.date,
      seats: ride.totalSeats,
      price: ride.price,
      driverId: ride.driverId ?? 0,
      notes: ride.notes ?? '',
    };
  }

  private rideNotFound(): void {
    this.notif.error('Trajet introuvable.');
    this.router.navigate(['/driver/rides']);
  }

  private done(message: string): void {
    this.saving.set(false);
    this.saved = true;
    this.notif.success(message);
    this.router.navigate(['/driver/rides']);
  }

  private failed(): void {
    this.saving.set(false);
    this.notif.error("L'enregistrement a échoué. L'API est-elle lancée ?");
  }
}
