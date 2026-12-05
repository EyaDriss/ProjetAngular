import { NgClass, NgStyle } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { SeatsLeftPipe } from '../../../shared/pipes/seats-left.pipe';

/** Composant imbriqué (niveau 3) : badge + barre de remplissage. */
@Component({
  selector: 'app-seats-badge',
  imports: [NgClass, NgStyle, SeatsLeftPipe],
  templateUrl: './seats-badge.component.html',
})
export class SeatsBadgeComponent {
  readonly seats = input.required<number>();
  readonly total = input.required<number>();

  protected readonly state = computed<'full' | 'low' | 'ok'>(() => {
    const seats = this.seats();
    return seats <= 0 ? 'full' : seats <= 2 ? 'low' : 'ok';
  });

  /** Pourcentage de places déjà réservées. */
  protected readonly filled = computed(() => {
    const total = this.total();
    return total > 0 ? Math.round(((total - this.seats()) / total) * 100) : 0;
  });
}
