import { Pipe, PipeTransform } from '@angular/core';

/** 3 -> « 3 places restantes », 1 -> « 1 place restante », 0 -> « Complet ». */
@Pipe({ name: 'seatsLeft' })
export class SeatsLeftPipe implements PipeTransform {
  transform(seats: number): string {
    if (seats <= 0) {
      return 'Complet';
    }
    return seats === 1 ? '1 place restante' : `${seats} places restantes`;
  }
}
