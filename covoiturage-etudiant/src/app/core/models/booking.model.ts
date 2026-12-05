export interface Booking {
  id: number;
  rideId: number;
  // Copie des infos du trajet au moment de la réservation (évite un 2e appel HTTP).
  from: string;
  to: string;
  date: string;
  unitPrice: number;
  passenger: string;
  phone: string;
  seats: number;
  createdAt: string;
}

export type NewBooking = Omit<Booking, 'id'>;

/** Données saisies dans le formulaire de réservation. */
export interface BookingRequest {
  passenger: string;
  phone: string;
  seats: number;
}
