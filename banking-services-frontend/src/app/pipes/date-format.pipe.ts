import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, formatDateTime } from '@shared/utils/formatters';

@Pipe({
  name: 'appDate',
  standalone: true,
  pure: true
})
export class DateFormatPipe implements PipeTransform {
  transform(
    value: string | number[] | Date | null | undefined,
    includeTime: boolean = false
  ): string {
    return includeTime ? formatDateTime(value) : formatDate(value);
  }
}
