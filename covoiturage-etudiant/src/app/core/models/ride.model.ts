export interface Ride {
  id: number;
  from: string;
  to: string;
  /** Format `YYYY-MM-DDTHH:mm` (valeur d'un input datetime-local). */
  date: string;
  /** Places encore disponibles. */
  seats: number;
  /** Capacité de départ. */
  totalSeats: number;
  /** Prix par place, en dinars. */
  price: number;
  /** Référence vers l'entité Driver (relation Driver 1 → N Ride). */
  driverId: number;
  /** Copie du nom et du téléphone du conducteur, pour l'affichage sans 2e requête. */
  driver: string;
  phone: string;
  notes?: string;
}

export type NewRide = Omit<Ride, 'id'>;
