import { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/** Guard canDeactivate : demande confirmation avant de quitter un formulaire modifié. */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() || confirm('Tu as des modifications non enregistrées. Quitter cette page ?');
