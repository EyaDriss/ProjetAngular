import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../../../core/models/booking.model';
import { BookingService } from '../../../core/services/booking.service';
import { PriceTndPipe } from '../../../shared/pipes/price-tnd.pipe';
import { TimeUntilPipe } from '../../../shared/pipes/time-until.pipe';

@Component({
  selector: 'app-my-bookings',
  imports: [DatePipe, RouterLink, PriceTndPipe, TimeUntilPipe],
  templateUrl: './my-bookings.component.html',
})
export class MyBookingsComponent implements OnInit {
  protected readonly bookingService = inject(BookingService);

  ngOnInit(): void {
    this.bookingService.load();
  }

  protected cancel(booking: Booking): void {
    if (confirm(`Annuler la réservation ${booking.from} → ${booking.to} ?`)) {
      this.bookingService.cancel(booking).subscribe();
    }
  }
}
