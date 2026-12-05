import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Booking } from '../../../core/models/booking.model';
import { Ride } from '../../../core/models/ride.model';
import { BookingService } from '../../../core/services/booking.service';
import { PriceTndPipe } from '../../../shared/pipes/price-tnd.pipe';

/**
 * Formulaire TEMPLATE-DRIVEN (TP6) : ngModel, ngForm, ngModelGroup.
 * Composant imbriqué dans RideDetail : input() pour le trajet, output() pour confirmer.
 */
@Component({
  selector: 'app-booking-form',
  imports: [FormsModule, PriceTndPipe],
  templateUrl: './booking-form.component.html',
})
export class BookingFormComponent {
  private readonly bookingService = inject(BookingService);

  readonly ride = input.required<Ride>();
  readonly booked = output<Booking>();

  protected readonly submitting = signal(false);

  protected model = {
    passenger: { name: '', phone: '' },
    seats: 1,
  };

  protected total(): number {
    return (Number(this.model.seats) || 0) * this.ride().price;
  }

  protected submit(form: NgForm): void {
    if (form.invalid) {
      form.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.bookingService
      .book(this.ride(), {
        passenger: this.model.passenger.name.trim(),
        phone: this.model.passenger.phone,
        seats: Number(this.model.seats),
      })
      .subscribe({
        next: (booking) => {
          this.booked.emit(booking);
          form.resetForm({ passenger: { name: '', phone: '' }, seats: 1 });
          this.submitting.set(false);
        },
        error: () => this.submitting.set(false),
      });
  }
}
