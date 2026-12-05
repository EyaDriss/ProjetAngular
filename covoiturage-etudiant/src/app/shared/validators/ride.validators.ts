import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Validator de groupe : le départ doit être différent de l'arrivée. */
export const differentCitiesValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const from = String(group.get('from')?.value ?? '').trim().toLowerCase();
  const to = String(group.get('to')?.value ?? '').trim().toLowerCase();
  return from && to && from === to ? { sameCity: true } : null;
};

/** Validator de champ : la date de départ doit être dans le futur. */
export const futureDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) {
    return null;
  }
  return new Date(control.value).getTime() > Date.now() ? null : { pastDate: true };
};
