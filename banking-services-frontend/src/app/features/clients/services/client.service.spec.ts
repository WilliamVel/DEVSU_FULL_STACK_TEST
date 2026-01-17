import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ClientService } from './client.service';
import { Client, ClientRequest } from '@core/models';
import { environment } from '@env/environment';

describe('ClientService', () => {
  let service: ClientService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  const mockClient: Client = {
    id: 1,
    clientId: 'CLI-001',
    name: 'John Doe',
    gender: 'Male',
    age: 30,
    identification: '1234567890',
    address: '123 Main St',
    phone: '555-1234',
    status: true
  };

  const mockClientRequest: ClientRequest = {
    name: 'John Doe',
    gender: 'Male',
    age: 30,
    identification: '1234567890',
    address: '123 Main St',
    phone: '555-1234',
    password: 'password123'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ClientService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ClientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAll', () => {
    it('should fetch all clients', () => {
      const mockClients: Client[] = [mockClient, { ...mockClient, id: 2, name: 'Jane Doe' }];

      service.getAll().subscribe(clients => {
        expect(clients).toEqual(mockClients);
        expect(clients.length).toBe(2);
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes`);
      expect(req.request.method).toBe('GET');
      req.flush(mockClients);
    });

    it('should return empty array when no clients exist', () => {
      service.getAll().subscribe(clients => {
        expect(clients).toEqual([]);
        expect(clients.length).toBe(0);
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes`);
      req.flush([]);
    });
  });

  describe('getById', () => {
    it('should fetch a client by id', () => {
      service.getById(1).subscribe(client => {
        expect(client).toEqual(mockClient);
        expect(client.id).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockClient);
    });

    it('should handle 404 error when client not found', () => {
      service.getById(999).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes/999`);
      req.flush('Client not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('create', () => {
    it('should create a new client', () => {
      service.create(mockClientRequest).subscribe(client => {
        expect(client).toEqual(mockClient);
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockClientRequest);
      req.flush(mockClient);
    });

    it('should handle validation error on create', () => {
      const invalidRequest = { ...mockClientRequest, name: '' };

      service.create(invalidRequest).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes`);
      req.flush({ message: 'Name is required' }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('update', () => {
    it('should update an existing client', () => {
      const updatedClient = { ...mockClient, name: 'John Updated' };

      service.update(1, mockClientRequest).subscribe(client => {
        expect(client).toEqual(updatedClient);
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes/1`);
      expect(req.request.method).toBe('PUT');
      req.flush(updatedClient);
    });
  });

  describe('delete', () => {
    it('should delete a client', () => {
      service.delete(1).subscribe(response => {
        expect(response).toBeUndefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle error when deleting non-existent client', () => {
      service.delete(999).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/clientes/999`);
      req.flush('Client not found', { status: 404, statusText: 'Not Found' });
    });
  });
});
