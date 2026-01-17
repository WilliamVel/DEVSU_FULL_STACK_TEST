import { Pipe, PipeTransform } from '@angular/core';
import { formatCurrency } from '@shared/utils/formatters';

@Pipe({
  name: 'appCurrency',
  standalone: true,
  pure: true
})
export class CurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined, locale?: string): string {
    return formatCurrency(value, locale);
  }
}
