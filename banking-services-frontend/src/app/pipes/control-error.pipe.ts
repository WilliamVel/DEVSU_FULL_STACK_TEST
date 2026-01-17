import { Pipe, PipeTransform } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

@Pipe({
  name: 'controlError',
  standalone: true,
  pure: true
})
export class ControlErrorPipe implements PipeTransform {

  transform(control: AbstractControl | null, fieldLabel?: string): string {
    if (!control?.errors || !control.touched) {
      return '';
    }

    const errors: ValidationErrors = control.errors;
    const label = fieldLabel || 'Este campo';

    if (errors['required']) return `${label} es requerido`;
    if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
    if (errors['maxlength']) return `Máximo ${errors['maxlength'].requiredLength} caracteres`;
    if (errors['min']) return `Valor mínimo es ${errors['min'].min}`;
    if (errors['max']) return `Valor máximo es ${errors['max'].max}`;
    if (errors['email']) return 'Formato de email inválido';
    if (errors['pattern']) return 'Formato inválido';
    
    return 'Valor inválido';
  }

}
