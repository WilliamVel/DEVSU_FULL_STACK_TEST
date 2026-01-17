import { Pipe, PipeTransform } from '@angular/core';
import { getAccountTypeLabel } from '@shared/utils/formatters';

@Pipe({
  name: 'accountType',
  standalone: true,
  pure: true
})
export class AccountTypePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return getAccountTypeLabel(value);
  }
}
