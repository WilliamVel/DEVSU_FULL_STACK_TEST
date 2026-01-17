import { Pipe, PipeTransform } from '@angular/core';
import { getMovementTypeLabel } from '@shared/utils/formatters';

@Pipe({
  name: 'movementType',
  standalone: true,
  pure: true
})
export class MovementTypePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return getMovementTypeLabel(value);
  }
}
