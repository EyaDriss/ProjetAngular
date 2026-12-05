import { Pipe, PipeTransform } from '@angular/core';

/** 12 -> « 12 DT », 7.5 -> « 7,5 DT ». */
@Pipe({ name: 'priceTnd' })
export class PriceTndPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    const amount = Number.isFinite(value) ? (value as number) : 0;
    const text = amount.toLocaleString('fr-FR', { maximumFractionDigits: 3 });
    return `${text} DT`;
  }
}
