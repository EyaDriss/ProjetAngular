import { Pipe, PipeTransform } from '@angular/core';

/**
 * « Départ dans 2 h 30 », « Départ dans 3 jours », « Déjà parti ».
 * Pipe pur : recalculé uniquement quand la date change (le paramètre `now`
 * permet de le tester sans dépendre de l'horloge).
 */
@Pipe({ name: 'timeUntil' })
export class TimeUntilPipe implements PipeTransform {
  transform(isoDate: string, now: number = Date.now()): string {
    const diff = new Date(isoDate).getTime() - now;
    if (Number.isNaN(diff)) {
      return '';
    }
    if (diff <= 0) {
      return 'Déjà parti';
    }
    const minutes = Math.floor(diff / 60_000);
    if (minutes < 60) {
      return `Départ dans ${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      const rest = minutes % 60;
      return rest ? `Départ dans ${hours} h ${String(rest).padStart(2, '0')}` : `Départ dans ${hours} h`;
    }
    const days = Math.floor(hours / 24);
    return `Départ dans ${days} jour${days > 1 ? 's' : ''}`;
  }
}
