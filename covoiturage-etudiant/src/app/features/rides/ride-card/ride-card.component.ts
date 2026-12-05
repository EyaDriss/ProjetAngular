import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ride } from '../../../core/models/ride.model';
import { FullRideDirective } from '../../../shared/directives/full-ride.directive';
import { HighlightDirective } from '../../../shared/directives/highlight.directive';
import { InitialsPipe } from '../../../shared/pipes/initials.pipe';
import { PriceTndPipe } from '../../../shared/pipes/price-tnd.pipe';
import { TimeUntilPipe } from '../../../shared/pipes/time-until.pipe';
import { BookButtonComponent } from '../book-button/book-button.component';
import { SeatsBadgeComponent } from '../seats-badge/seats-badge.component';

/**
 * Composant imbriqué (niveau 2) :
 *  - reçoit le trajet du parent (RideList) avec input()
 *  - contient SeatsBadge et BookButton (niveau 3)
 *  - remonte l'intention de réserver au parent avec output()
 */
@Component({
  selector: 'app-ride-card',
  imports: [
    DatePipe,
    RouterLink,
    PriceTndPipe,
    TimeUntilPipe,
    InitialsPipe,
    FullRideDirective,
    HighlightDirective,
    SeatsBadgeComponent,
    BookButtonComponent,
  ],
  templateUrl: './ride-card.component.html',
})
export class RideCardComponent {
  readonly ride = input.required<Ride>();
  readonly reserve = output<Ride>();
}
