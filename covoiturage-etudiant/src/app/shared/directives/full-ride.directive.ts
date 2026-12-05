import { Directive, input } from '@angular/core';

/**
 * Directive d'attribut personnalisée : grise la carte quand le trajet est complet.
 * Usage : <article [appFullRide]="ride.seats === 0">
 */
@Directive({
  selector: '[appFullRide]',
  host: {
    '[class.opacity-60]': 'appFullRide()',
    '[class.grayscale]': 'appFullRide()',
  },
})
export class FullRideDirective {
  readonly appFullRide = input<boolean>(false);
}
