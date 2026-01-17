import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AccountService } from '../../services/account.service';
import { ClientService } from '../../../clients/services/client.service';
import { Client } from '@core/models';
import { AlertService } from '@shared/services';
import { ACCOUNT_TYPES } from '@shared';
import { ControlErrorPipe } from '@pipes/control-error.pipe';

@Component({
  selector: 'app-account-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ControlErrorPipe],
  templateUrl: './account-form.component.html',
  styleUrl: './account-form.component.css'
})
export class AccountFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private accountService = inject(AccountService);
  private clientService = inject(ClientService);
  private alertService = inject(AlertService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form!: FormGroup;
  isEditMode = false;
  accountId: number | null = null;
  loading = false;
  submitting = false;
  clients: Client[] = [];
  loadingClients = false;

  accountTypes = ACCOUNT_TYPES;

  ngOnInit(): void {
    this.initForm();
    this.loadClients();
    this.checkEditMode();
  }

  private initForm(): void {
    this.form = this.fb.group({
      number: ['', [Validators.required, Validators.maxLength(20)]],
      type: ['', Validators.required],
      initialBalance: [0, [Validators.required, Validators.min(0)]],
      clientId: [null, Validators.required]
    });
  }

  private loadClients(): void {
    this.loadingClients = true;
    this.clientService.getAll().subscribe({
      next: (clients) => {
        this.clients = clients.filter(c => c.status);
        this.loadingClients = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Fallo al cargar los clientes');
        this.loadingClients = false;
      }
    });
  }

  private checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.accountId = +id;
      this.loadAccount();
    }
  }

  private loadAccount(): void {
    if (!this.accountId) return;

    this.loading = true;
    this.accountService.getById(this.accountId).subscribe({
      next: (account) => {
        this.form.patchValue({
          number: account.number,
          type: account.type,
          initialBalance: account.initialBalance,
          clientId: account.clientId
        });
        this.loading = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Fallo al cargar la cuenta');
        this.loading = false;
        this.router.navigate(['/accounts']);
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
      ? this.accountService.update(this.accountId!, formValue)
      : this.accountService.create(formValue);

    request.subscribe({
      next: () => {
        const message = this.isEditMode
          ? 'Cuenta actualizada con éxito'
          : 'Cuenta creada con éxito';
        this.alertService.success(message);
        this.router.navigate(['/accounts']);
      },
      error: (error) => {
        this.alertService.error(error.message || 'Fallo al guardar la cuenta');
        this.submitting = false;
      }
    });
  }

  get numberControl() { return this.form.get('number'); }
  get typeControl() { return this.form.get('type'); }
  get initialBalanceControl() { return this.form.get('initialBalance'); }
  get clientIdControl() { return this.form.get('clientId'); }
}
