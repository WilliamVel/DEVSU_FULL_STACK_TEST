import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AccountService } from './account.service';
import { Account, AccountRequest } from '@core/models';
import { environment } from '@env/environment';

describe('AccountService', () => {
  let service: AccountService;
  let httpMock: HttpTestingController;
  const {apiUrl} = environment;

  const mockAccount: Account = {
    id: 1,
    number: '123456789',
    type: 'SAVINGS',
    initialBalance: 1000,
    currentBalance: 1500,
    status: true,
    clientId: 1,
    clientName: 'John Doe'
  };

  const mockAccountRequest: AccountRequest = {
    number: '123456789',
    type: 'SAVINGS',
    initialBalance: 1000,
    clientId: 1
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AccountService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AccountService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAll', () => {
    it('should fetch all accounts', () => {
      const mockAccounts: Account[] = [
        mockAccount,
        { ...mockAccount, id: 2, number: '987654321', type: 'CHECKING' }
      ];

      service.getAll().subscribe(accounts => {
        expect(accounts).toEqual(mockAccounts);
        expect(accounts.length).toBe(2);
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas`);
      expect(req.request.method).toBe('GET');
      req.flush(mockAccounts);
    });

    it('should return empty array when no accounts exist', () => {
      service.getAll().subscribe(accounts => {
        expect(accounts).toEqual([]);
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas`);
      req.flush([]);
    });
  });

  describe('getById', () => {
    it('should fetch an account by id', () => {
      service.getById(1).subscribe(account => {
        expect(account).toEqual(mockAccount);
        expect(account.number).toBe('123456789');
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockAccount);
    });

    it('should handle 404 error when account not found', () => {
      service.getById(999).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas/999`);
      req.flush('Account not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getByClientId', () => {
    it('should fetch accounts by client id', () => {
      const mockAccounts: Account[] = [mockAccount];

      service.getByClientId(1).subscribe(accounts => {
        expect(accounts).toEqual(mockAccounts);
        expect(accounts[0].clientId).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas/cliente/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockAccounts);
    });
  });

  describe('create', () => {
    it('should create a new account', () => {
      service.create(mockAccountRequest).subscribe(account => {
        expect(account).toEqual(mockAccount);
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockAccountRequest);
      req.flush(mockAccount);
    });

    it('should handle validation error on create', () => {
      const invalidRequest = { ...mockAccountRequest, initialBalance: -100 };

      service.create(invalidRequest).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas`);
      req.flush({ message: 'Initial balance must be positive' }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('update', () => {
    it('should update an existing account', () => {
      const updatedAccount = { ...mockAccount, initialBalance: 2000 };

      service.update(1, mockAccountRequest).subscribe(account => {
        expect(account).toEqual(updatedAccount);
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas/1`);
      expect(req.request.method).toBe('PUT');
      req.flush(updatedAccount);
    });
  });

  describe('delete', () => {
    it('should delete an account', () => {
      service.delete(1).subscribe(response => {
        expect(response).toBeUndefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle error when account has balance', () => {
      service.delete(1).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/cuentas/1`);
      req.flush({ message: 'Cannot delete account with balance' }, { status: 400, statusText: 'Bad Request' });
    });
  });
});
