import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { MovementService } from './movement.service';
import { Movement, MovementRequest } from '@core/models';
import { environment } from '@env/environment';

describe('MovementService', () => {
  let service: MovementService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  const mockMovement: Movement = {
    id: 1,
    date: '2024-01-15T10:30:00',
    movementType: 'CREDIT',
    amount: 500,
    balance: 1500,
    accountNumber: '123456789'
  };

  const mockMovementRequest: MovementRequest = {
    accountId: 1,
    movementType: 'CREDIT',
    amount: 500
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MovementService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(MovementService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAll', () => {
    it('should fetch all movements', () => {
      const mockMovements: Movement[] = [
        mockMovement,
        { ...mockMovement, id: 2, movementType: 'DEBIT', amount: -200, balance: 1300 }
      ];

      service.getAll().subscribe(movements => {
        expect(movements).toEqual(mockMovements);
        expect(movements.length).toBe(2);
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      expect(req.request.method).toBe('GET');
      req.flush(mockMovements);
    });

    it('should return empty array when no movements exist', () => {
      service.getAll().subscribe(movements => {
        expect(movements).toEqual([]);
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      req.flush([]);
    });
  });

  describe('getById', () => {
    it('should fetch a movement by id', () => {
      service.getById(1).subscribe(movement => {
        expect(movement).toEqual(mockMovement);
        expect(movement.movementType).toBe('CREDIT');
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockMovement);
    });

    it('should handle 404 error when movement not found', () => {
      service.getById(999).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos/999`);
      req.flush('Movement not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getByAccountId', () => {
    it('should fetch movements by account id', () => {
      const mockMovements: Movement[] = [mockMovement];

      service.getByAccountId(1).subscribe(movements => {
        expect(movements).toEqual(mockMovements);
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos/cuenta/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockMovements);
    });
  });

  describe('create', () => {
    it('should create a credit movement', () => {
      service.create(mockMovementRequest).subscribe(movement => {
        expect(movement).toEqual(mockMovement);
        expect(movement.movementType).toBe('CREDIT');
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockMovementRequest);
      req.flush(mockMovement);
    });

    it('should create a debit movement', () => {
      const debitRequest: MovementRequest = {
        accountId: 1,
        movementType: 'DEBIT',
        amount: 200
      };
      const debitMovement: Movement = {
        ...mockMovement,
        movementType: 'DEBIT',
        amount: -200,
        balance: 1300
      };

      service.create(debitRequest).subscribe(movement => {
        expect(movement.movementType).toBe('DEBIT');
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      expect(req.request.method).toBe('POST');
      req.flush(debitMovement);
    });

    it('should handle insufficient balance error', () => {
      const debitRequest: MovementRequest = {
        accountId: 1,
        movementType: 'DEBIT',
        amount: 10000
      };

      service.create(debitRequest).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      req.flush({ message: 'Saldo no disponible' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle daily limit exceeded error', () => {
      const debitRequest: MovementRequest = {
        accountId: 1,
        movementType: 'DEBIT',
        amount: 1500
      };

      service.create(debitRequest).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      req.flush({ message: 'Cupo diario Excedido' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle validation error for negative amount', () => {
      const invalidRequest: MovementRequest = {
        accountId: 1,
        movementType: 'CREDIT',
        amount: -100
      };

      service.create(invalidRequest).subscribe({
        error: (error) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/movimientos`);
      req.flush({ message: 'Amount must be positive' }, { status: 400, statusText: 'Bad Request' });
    });
  });
});
