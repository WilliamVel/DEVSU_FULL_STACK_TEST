import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ClientService } from '../../services/client.service';
import { AlertService } from '@shared/services';
import { GENDERS } from '@shared';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './client-form.component.html',
  styleUrl: './client-form.component.css'
})
export class ClientFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private clientService = inject(ClientService);
  private alertService = inject(AlertService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form!: FormGroup;
  isEditMode = false;
  clientId: number | null = null;
  loading = false;
  submitting = false;

  genders = GENDERS;

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      gender: ['', Validators.required],
      age: [null, [Validators.required, Validators.min(0), Validators.max(150)]],
      identification: ['', Validators.required],
      address: ['', Validators.maxLength(200)],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  private checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.clientId = +id;
      this.loadClient();
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  private loadClient(): void {
    if (!this.clientId) return;

    this.loading = true;
    this.clientService.getById(this.clientId).subscribe({
      next: (client) => {
        this.form.patchValue({
          name: client.name,
          gender: client.gender,
          age: client.age,
          identification: client.identification,
          address: client.address,
          phone: client.phone
        });
        this.loading = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al cargar el cliente');
        this.loading = false;
        this.router.navigate(['/clients']);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.form.value;

    const request = this.isEditMode
      ? this.clientService.update(this.clientId!, formValue)
      : this.clientService.create(formValue);

    request.subscribe({
      next: () => {
        const message = this.isEditMode
          ? 'Cliente actualizado exitosamente'
          : 'Cliente creado exitosamente';
        this.alertService.success(message);
        this.router.navigate(['/clients']);
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al guardar el cliente');
        this.submitting = false;
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  private readonly fieldLabels: Record<string, string> = {
    name: 'Nombre',
    gender: 'Género',
    age: 'Edad',
    identification: 'Identificación',
    address: 'Dirección',
    phone: 'Teléfono',
    password: 'Contraseña'
  };

  getFieldError(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) return '';

    const label = this.fieldLabels[field] || field;

    if (control.errors['required']) return `${label} es requerido`;
    if (control.errors['minlength']) return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
    if (control.errors['maxlength']) return `Máximo ${control.errors['maxlength'].requiredLength} caracteres`;
    if (control.errors['min']) return `El valor mínimo es ${control.errors['min'].min}`;
    if (control.errors['max']) return `El valor máximo es ${control.errors['max'].max}`;

    return 'Valor inválido';
  }
}
