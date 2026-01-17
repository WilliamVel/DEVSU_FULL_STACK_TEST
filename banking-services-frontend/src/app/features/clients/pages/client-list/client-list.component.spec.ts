import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { ClientListComponent } from './client-list.component';
import { ClientService } from '../../services/client.service';
import { AlertService } from '@shared/services';
import { Client } from '@core/models';

describe('ClientListComponent', () => {
  let component: ClientListComponent;
  let fixture: ComponentFixture<ClientListComponent>;
  let clientService: jest.Mocked<ClientService>;
  let alertService: jest.Mocked<AlertService>;
  let router: Router;

  const mockClients: Client[] = [
    {
      id: 1,
      clientId: 'CLI-001',
      name: 'John Doe',
      gender: 'Male',
      age: 30,
      identification: '1234567890',
      address: '123 Main St',
      phone: '555-1234',
      status: true
    },
    {
      id: 2,
      clientId: 'CLI-002',
      name: 'Jane Smith',
      gender: 'Female',
      age: 25,
      identification: '0987654321',
      address: '456 Oak Ave',
      phone: '555-5678',
      status: true
    }
  ];

  beforeEach(async () => {
    const clientServiceMock = {
      getAll: jest.fn(),
      delete: jest.fn()
    };

    const alertServiceMock = {
      success: jest.fn(),
      error: jest.fn(),
      warning: jest.fn(),
      info: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ClientListComponent],
      providers: [
        provideRouter([
          { path: 'clients', component: ClientListComponent },
          { path: 'clients/edit/:id', component: ClientListComponent }
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ClientService, useValue: clientServiceMock },
        { provide: AlertService, useValue: alertServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ClientListComponent);
    component = fixture.componentInstance;
    clientService = TestBed.inject(ClientService) as jest.Mocked<ClientService>;
    alertService = TestBed.inject(AlertService) as jest.Mocked<AlertService>;
    router = TestBed.inject(Router);
  });

  it('should create', () => {
    clientService.getAll.mockReturnValue(of([]));
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load clients on init', () => {
      clientService.getAll.mockReturnValue(of(mockClients));
      fixture.detectChanges();

      expect(clientService.getAll).toHaveBeenCalled();
      expect(component.clients).toEqual(mockClients);
      expect(component.loading).toBeFalsy();
    });

    it('should handle error when loading clients fails', () => {
      clientService.getAll.mockReturnValue(throwError(() => new Error('Network error')));
      fixture.detectChanges();

      expect(alertService.error).toHaveBeenCalledWith('Network error');
      expect(component.loading).toBeFalsy();
    });

    it('should set loading state while fetching clients', fakeAsync(() => {
      // Use a delayed observable to properly test loading state
      const { delay } = require('rxjs');
      clientService.getAll.mockReturnValue(of(mockClients).pipe(delay(100)));

      expect(component.loading).toBeFalsy();
      component.loadClients();
      expect(component.loading).toBeTruthy();

      tick(100);
      expect(component.loading).toBeFalsy();
    }));
  });

  describe('onTableAction', () => {
    beforeEach(() => {
      clientService.getAll.mockReturnValue(of(mockClients));
      fixture.detectChanges();
    });

    it('should navigate to edit page on edit action', () => {
      const navigateSpy = jest.spyOn(router, 'navigate');
      const event = { action: 'edit', item: mockClients[0] };

      component.onTableAction(event);

      expect(navigateSpy).toHaveBeenCalledWith(['/clients/edit', 1]);
    });

    it('should show delete confirmation on delete action', () => {
      const event = { action: 'delete', item: mockClients[0] };

      component.onTableAction(event);

      expect(component.showDeleteConfirm).toBeTruthy();
      expect(component.clientToDelete).toEqual(mockClients[0]);
    });
  });

  describe('confirmDelete', () => {
    beforeEach(() => {
      clientService.getAll.mockReturnValue(of(mockClients));
      fixture.detectChanges();
    });

    it('should set client to delete and show confirmation', () => {
      component.confirmDelete(mockClients[0]);

      expect(component.clientToDelete).toEqual(mockClients[0]);
      expect(component.showDeleteConfirm).toBeTruthy();
    });
  });

  describe('cancelDelete', () => {
    beforeEach(() => {
      clientService.getAll.mockReturnValue(of(mockClients));
      fixture.detectChanges();
    });

    it('should clear client to delete and hide confirmation', () => {
      component.clientToDelete = mockClients[0];
      component.showDeleteConfirm = true;

      component.cancelDelete();

      expect(component.clientToDelete).toBeNull();
      expect(component.showDeleteConfirm).toBeFalsy();
    });
  });

  describe('deleteClient', () => {
    beforeEach(() => {
      clientService.getAll.mockReturnValue(of(mockClients));
      fixture.detectChanges();
    });

    it('should delete client and show success message', () => {
      clientService.delete.mockReturnValue(of(undefined));
      component.clientToDelete = mockClients[0];
      component.showDeleteConfirm = true;

      component.deleteClient();

      expect(clientService.delete).toHaveBeenCalledWith(1);
      expect(alertService.success).toHaveBeenCalledWith('Cliente eliminado exitosamente');
      expect(component.showDeleteConfirm).toBeFalsy();
      expect(component.clientToDelete).toBeNull();
    });

    it('should handle error when delete fails', () => {
      clientService.delete.mockReturnValue(throwError(() => new Error('Delete failed')));
      component.clientToDelete = mockClients[0];

      component.deleteClient();

      expect(alertService.error).toHaveBeenCalledWith('Delete failed');
      expect(component.deleting).toBeFalsy();
    });

    it('should not delete if no client is selected', () => {
      component.clientToDelete = null;

      component.deleteClient();

      expect(clientService.delete).not.toHaveBeenCalled();
    });

    it('should reload clients after successful delete', () => {
      clientService.delete.mockReturnValue(of(undefined));
      component.clientToDelete = mockClients[0];

      const loadClientsSpy = jest.spyOn(component, 'loadClients');
      component.deleteClient();

      expect(loadClientsSpy).toHaveBeenCalled();
    });
  });

  describe('table configuration', () => {
    beforeEach(() => {
      clientService.getAll.mockReturnValue(of(mockClients));
      fixture.detectChanges();
    });

    it('should have correct columns configured', () => {
      expect(component.columns).toEqual([
        { key: 'name', label: 'Nombre' },
        { key: 'identification', label: 'Identificación' },
        { key: 'gender', label: 'Género' },
        { key: 'age', label: 'Edad', type: 'number' },
        { key: 'phone', label: 'Teléfono' },
        { key: 'status', label: 'Estado', type: 'boolean' }
      ]);
    });

    it('should have correct actions configured', () => {
      expect(component.actions).toEqual([
        { label: 'Editar', icon: '✏️', action: 'edit', class: 'btn-primary' },
        { label: 'Eliminar', icon: '🗑️', action: 'delete', class: 'btn-danger' }
      ]);
    });
  });
});
