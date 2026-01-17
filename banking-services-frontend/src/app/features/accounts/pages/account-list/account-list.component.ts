import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AccountService } from '../../services/account.service';
import { Account } from '@core/models';
import { AlertService } from '@shared/services';
import { TableComponent, TableColumn, TableAction, ConfirmDialogComponent } from '@shared/components';

@Component({
  selector: 'app-account-list',
  standalone: true,
  imports: [RouterLink, TableComponent, ConfirmDialogComponent],
  templateUrl: './account-list.component.html',
  styleUrl: './account-list.component.css'
})
export class AccountListComponent implements OnInit {
  private accountService = inject(AccountService);
  private alertService = inject(AlertService);
  private router = inject(Router);

  accounts: Account[] = [];
  loading = false;
  showDeleteConfirm = false;
  accountToDelete: Account | null = null;
  deleting = false;

  columns: TableColumn[] = [
    { key: 'number', label: 'Número de cuenta' },
    { key: 'type', label: 'Tipo' },
    { key: 'clientName', label: 'Cliente' },
    { key: 'initialBalance', label: 'Saldo inicial', type: 'currency' },
    { key: 'currentBalance', label: 'Saldo actual', type: 'currency' },
    { key: 'status', label: 'Estado', type: 'boolean' }
  ];

  actions: TableAction[] = [
    { label: 'Editar', icon: '✏️', action: 'edit', class: 'btn-primary' },
    { label: 'Eliminar', icon: '🗑️', action: 'delete', class: 'btn-danger' }
  ];

  ngOnInit(): void {
    this.loadAccounts();
  }

  loadAccounts(): void {
    this.loading = true;
    this.accountService.getAll().subscribe({
      next: (accounts) => {
        this.accounts = accounts;
        this.loading = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Fallo al cargar las cuentas');
        this.loading = false;
      }
    });
  }

  onTableAction(event: { action: string; item: Account }): void {
    const { action, item } = event;

    switch (action) {
      case 'edit':
        this.router.navigate(['/accounts/edit', item.id]);
        break;
      case 'delete':
        this.confirmDelete(item);
        break;
    }
  }

  confirmDelete(account: Account): void {
    this.accountToDelete = account;
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.accountToDelete = null;
    this.showDeleteConfirm = false;
  }

  deleteAccount(): void {
    if (!this.accountToDelete) return;

    this.deleting = true;
    this.accountService.delete(this.accountToDelete.id).subscribe({
      next: () => {
        this.alertService.success('Cuenta eliminada con éxito');
        this.showDeleteConfirm = false;
        this.accountToDelete = null;
        this.deleting = false;
        this.loadAccounts();
      },
      error: (error) => {
        this.alertService.error(error.message ?? 'Fallo al eliminar la cuenta');
        this.deleting = false;
      }
    });
  }
}
