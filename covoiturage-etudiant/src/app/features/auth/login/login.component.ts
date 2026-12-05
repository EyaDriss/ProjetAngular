import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DriverService } from '../../../core/services/driver.service';

/** Page de connexion : liste déroulante alimentée par DriverService (les conducteurs viennent du resolver). */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly drivers = inject(DriverService).drivers;
  protected readonly submitted = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    driverId: [0, [Validators.min(1)]],
  });

  protected submit(): void {
    this.submitted.set(true);
    const driver = this.drivers().find((d) => d.id === this.form.controls.driverId.value);
    if (!driver) {
      return;
    }
    this.auth.login(driver);
    this.router.navigateByUrl(this.returnUrl());
  }

  /** On n'accepte qu'une adresse interne (commençant par un seul « / »). */
  private returnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/driver';
  }
}
