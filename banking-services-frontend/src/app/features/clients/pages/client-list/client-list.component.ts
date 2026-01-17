import { Component, OnInit, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientService } from '../../services/client.service';
import { Client } from '@core/models';
import { AlertService } from '@shared/services';
import { TableComponent, TableColumn, TableAction, ConfirmDialogComponent } from '@shared/components';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [RouterLink, TableComponent, ConfirmDialogComponent],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ClientListComponent implements OnInit {
  private clientService = inject(ClientService);
  private alertService = inject(AlertService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  clients: Client[] = [];
  loading = false;
  showDeleteConfirm = false;
  clientToDelete: Client | null = null;
  deleting = false;

  columns: TableColumn[] = [
    { key: 'name', label: 'Nombre' },
    { key: 'identification', label: 'Identificación' },
    { key: 'gender', label: 'Género' },
    { key: 'age', label: 'Edad', type: 'number' },
    { key: 'phone', label: 'Teléfono' },
    { key: 'status', label: 'Estado', type: 'boolean' }
  ];

  actions: TableAction[] = [
    { label: 'Editar', icon: '✏️', action: 'edit', class: 'btn-primary' },
    { label: 'Eliminar', icon: '🗑️', action: 'delete', class: 'btn-danger' }
  ];

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.loading = true;
    this.cdr.markForCheck(); // Mark for check to show loading state
    this.clientService.getAll().subscribe({
      next: (clients) => {
        this.clients = clients;
        this.loading = false;
        this.cdr.markForCheck(); // Mark for check when data arrives
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al cargar los clientes');
        this.loading = false;
        this.cdr.markForCheck(); // Mark for check on error
      }
    });
  }

  onTableAction(event: { action: string; item: Client }): void {
    const { action, item } = event;

    switch (action) {
      case 'edit':
        this.router.navigate(['/clients/edit', item.id]);
        break;
      case 'delete':
        this.confirmDelete(item);
        break;
    }
  }

  confirmDelete(client: Client): void {
    this.clientToDelete = client;
    this.showDeleteConfirm = true;
    this.cdr.markForCheck(); // Mark for check to show dialog
  }

  cancelDelete(): void {
    this.clientToDelete = null;
    this.showDeleteConfirm = false;
    this.cdr.markForCheck(); // Mark for check to hide dialog
  }

  deleteClient(): void {
    if (!this.clientToDelete) return;

    this.deleting = true;
    this.cdr.markForCheck(); // Mark for check to show loading in dialog
    this.clientService.delete(this.clientToDelete.id).subscribe({
      next: () => {
        this.alertService.success('Cliente eliminado exitosamente');
        this.showDeleteConfirm = false;
        this.clientToDelete = null;
        this.deleting = false;
        this.cdr.markForCheck(); // Update UI
        this.loadClients();
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al eliminar el cliente');
        this.deleting = false;
        this.cdr.markForCheck(); // Update UI on error
      }
    });
  }
}
