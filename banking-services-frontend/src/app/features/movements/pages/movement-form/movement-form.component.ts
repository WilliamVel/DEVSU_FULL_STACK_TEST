import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MovementService } from '../../services/movement.service';
import { AccountService } from '../../../accounts/services/account.service';
import { Account } from '@core/models';
import { AlertService } from '@shared/services';
import {
  MOVEMENT_TYPES,
  formatCurrency as formatCurrencyUtil,
  getAccountTypeLabel as getAccountTypeLabelUtil
} from '@shared';

@Component({
  selector: 'app-movement-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './movement-form.component.html',
  styleUrl: './movement-form.component.css'
})
export class MovementFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private movementService = inject(MovementService);
  private accountService = inject(AccountService);
  private alertService = inject(AlertService);
  private router = inject(Router);

  form!: FormGroup;
  submitting = false;
  accounts: Account[] = [];
  loadingAccounts = false;
  selectedAccount: Account | null = null;

  movementTypes = MOVEMENT_TYPES;

  ngOnInit(): void {
    this.initForm();
    this.loadAccounts();
  }

  private initForm(): void {
    this.form = this.fb.group({
      accountId: [null, Validators.required],
      movementType: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]]
    });

    this.form.get('accountId')?.valueChanges.subscribe(accountId => {
      this.selectedAccount = this.accounts.find(a => a.id === accountId) || null;
    });
  }

  private loadAccounts(): void {
    this.loadingAccounts = true;
    this.accountService.getAll().subscribe({
      next: (accounts) => {
        this.accounts = accounts.filter(a => a.status);
        this.loadingAccounts = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al cargar las cuentas');
        this.loadingAccounts = false;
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

    this.movementService.create(formValue).subscribe({
      next: () => {
        const typeLabel = formValue.movementType === 'CREDIT' ? 'Depósito' : 'Retiro';
        this.alertService.success(`${typeLabel} completado exitosamente`);
        this.router.navigate(['/movements']);
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al procesar la transacción');
        this.submitting = false;
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) return `${this.getFieldLabel(field)} es requerido`;
    if (control.errors['min']) return `El monto mínimo es $0.01`;

    return 'Valor inválido';
  }

  private getFieldLabel(field: string): string {
    const labels: Record<string, string> = {
      accountId: 'Cuenta',
      movementType: 'Tipo de transacción',
      amount: 'Monto'
    };
    return labels[field] || field;
  }

  getAccountTypeLabel(type: string): string {
    return getAccountTypeLabelUtil(type);
  }

  formatCurrency(amount: number): string {
    return formatCurrencyUtil(amount);
  }

  getPreviewBalance(): number | null {
    if (!this.selectedAccount || !this.form.get('amount')?.value || !this.form.get('movementType')?.value) {
      return null;
    }

    const amount = this.form.get('amount')?.value;
    const type = this.form.get('movementType')?.value;
    const currentBalance = this.selectedAccount.currentBalance;

    return type === 'CREDIT'
      ? currentBalance + amount
      : currentBalance - amount;
  }

  isInsufficientBalance(): boolean {
    const previewBalance = this.getPreviewBalance();
    return previewBalance !== null && previewBalance < 0;
  }
}
