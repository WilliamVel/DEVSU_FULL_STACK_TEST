import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { MovementFormComponent } from './movement-form.component';
import { MovementService } from '../../services/movement.service';
import { AccountService } from '../../../accounts/services/account.service';
import { AlertService } from '@shared/services';
import { Account } from '@core/models';

describe('MovementFormComponent', () => {
  let component: MovementFormComponent;
  let fixture: ComponentFixture<MovementFormComponent>;
  let movementService: jest.Mocked<MovementService>;
  let accountService: jest.Mocked<AccountService>;
  let alertService: jest.Mocked<AlertService>;
  let router: Router;

  const mockAccounts: Account[] = [
    {
      id: 1,
      number: '123456789',
      type: 'SAVINGS',
      initialBalance: 1000,
      currentBalance: 1500,
      status: true,
      clientId: 1,
      clientName: 'John Doe'
    },
    {
      id: 2,
      number: '987654321',
      type: 'CHECKING',
      initialBalance: 500,
      currentBalance: 300,
      status: true,
      clientId: 1,
      clientName: 'John Doe'
    }
  ];

  beforeEach(async () => {
    const movementServiceMock = {
      create: jest.fn()
    };

    const accountServiceMock = {
      getAll: jest.fn()
    };

    const alertServiceMock = {
      success: jest.fn(),
      error: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [MovementFormComponent, ReactiveFormsModule],
      providers: [
        provideRouter([
          { path: 'movements', component: MovementFormComponent },
          { path: 'movements/create', component: MovementFormComponent }
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MovementService, useValue: movementServiceMock },
        { provide: AccountService, useValue: accountServiceMock },
        { provide: AlertService, useValue: alertServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MovementFormComponent);
    component = fixture.componentInstance;
    movementService = TestBed.inject(MovementService) as jest.Mocked<MovementService>;
    accountService = TestBed.inject(AccountService) as jest.Mocked<AccountService>;
    alertService = TestBed.inject(AlertService) as jest.Mocked<AlertService>;
    router = TestBed.inject(Router);

    accountService.getAll.mockReturnValue(of(mockAccounts));
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load accounts on init', () => {
      fixture.detectChanges();

      expect(accountService.getAll).toHaveBeenCalled();
      expect(component.accounts).toEqual(mockAccounts);
    });

    it('should filter only active accounts', () => {
      const accountsWithInactive = [
        ...mockAccounts,
        { ...mockAccounts[0], id: 3, status: false }
      ];
      accountService.getAll.mockReturnValue(of(accountsWithInactive));

      fixture.detectChanges();

      expect(component.accounts.length).toBe(2);
      expect(component.accounts.every(a => a.status)).toBeTruthy();
    });

    it('should handle error when loading accounts fails', () => {
      accountService.getAll.mockReturnValue(throwError(() => new Error('Network error')));

      fixture.detectChanges();

      expect(alertService.error).toHaveBeenCalledWith('Network error');
    });
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should initialize form with empty values', () => {
      expect(component.form.get('accountId')?.value).toBeNull();
      expect(component.form.get('movementType')?.value).toBe('');
      expect(component.form.get('amount')?.value).toBeNull();
    });

    it('should require all fields', () => {
      expect(component.form.valid).toBeFalsy();
      expect(component.form.get('accountId')?.errors?.['required']).toBeTruthy();
      expect(component.form.get('movementType')?.errors?.['required']).toBeTruthy();
      expect(component.form.get('amount')?.errors?.['required']).toBeTruthy();
    });

    it('should validate minimum amount', () => {
      component.form.patchValue({ amount: 0 });
      expect(component.form.get('amount')?.errors?.['min']).toBeTruthy();

      component.form.patchValue({ amount: 0.01 });
      expect(component.form.get('amount')?.errors).toBeNull();
    });
  });

  describe('Account Selection', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should set selected account when account is selected', () => {
      component.form.patchValue({ accountId: 1 });

      expect(component.selectedAccount).toEqual(mockAccounts[0]);
    });

    it('should clear selected account when null is selected', () => {
      component.form.patchValue({ accountId: 1 });
      component.form.patchValue({ accountId: null });

      expect(component.selectedAccount).toBeNull();
    });
  });

  describe('Balance Preview', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should return null when no account selected', () => {
      expect(component.getPreviewBalance()).toBeNull();
    });

    it('should return null when amount is not set', () => {
      component.form.patchValue({ accountId: 1 });
      expect(component.getPreviewBalance()).toBeNull();
    });

    it('should calculate credit preview correctly', () => {
      component.form.patchValue({
        accountId: 1,
        movementType: 'CREDIT',
        amount: 500
      });

      expect(component.getPreviewBalance()).toBe(2000); // 1500 + 500
    });

    it('should calculate debit preview correctly', () => {
      component.form.patchValue({
        accountId: 1,
        movementType: 'DEBIT',
        amount: 500
      });

      expect(component.getPreviewBalance()).toBe(1000); // 1500 - 500
    });

    it('should detect insufficient balance', () => {
      component.form.patchValue({
        accountId: 1,
        movementType: 'DEBIT',
        amount: 2000
      });

      expect(component.isInsufficientBalance()).toBeTruthy();
    });

    it('should not flag sufficient balance as insufficient', () => {
      component.form.patchValue({
        accountId: 1,
        movementType: 'DEBIT',
        amount: 500
      });

      expect(component.isInsufficientBalance()).toBeFalsy();
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should create credit movement on valid submission', fakeAsync(() => {
      movementService.create.mockReturnValue(of({
        id: 1,
        date: '2024-01-15',
        movementType: 'CREDIT',
        amount: 500,
        balance: 2000,
        accountNumber: '123456789'
      }));

      component.form.patchValue({
        accountId: 1,
        movementType: 'CREDIT',
        amount: 500
      });

      component.onSubmit();
      tick();

      expect(movementService.create).toHaveBeenCalledWith({
        accountId: 1,
        movementType: 'CREDIT',
        amount: 500
      });
      expect(alertService.success).toHaveBeenCalledWith('Depósito completado exitosamente');
    }));

    it('should create debit movement on valid submission', fakeAsync(() => {
      movementService.create.mockReturnValue(of({
        id: 1,
        date: '2024-01-15',
        movementType: 'DEBIT',
        amount: -200,
        balance: 1300,
        accountNumber: '123456789'
      }));

      component.form.patchValue({
        accountId: 1,
        movementType: 'DEBIT',
        amount: 200
      });

      component.onSubmit();
      tick();

      expect(alertService.success).toHaveBeenCalledWith('Retiro completado exitosamente');
    }));

    it('should not submit invalid form', () => {
      component.onSubmit();

      expect(movementService.create).not.toHaveBeenCalled();
    });

    it('should handle insufficient balance error from API', fakeAsync(() => {
      movementService.create.mockReturnValue(throwError(() => ({ message: 'Saldo no disponible' })));

      component.form.patchValue({
        accountId: 1,
        movementType: 'DEBIT',
        amount: 5000
      });

      component.onSubmit();
      tick();

      expect(alertService.error).toHaveBeenCalledWith('Saldo no disponible');
      expect(component.submitting).toBeFalsy();
    }));

    it('should handle daily limit error from API', fakeAsync(() => {
      movementService.create.mockReturnValue(throwError(() => ({ message: 'Cupo diario Excedido' })));

      component.form.patchValue({
        accountId: 1,
        movementType: 'DEBIT',
        amount: 1500
      });

      component.onSubmit();
      tick();

      expect(alertService.error).toHaveBeenCalledWith('Cupo diario Excedido');
    }));
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should format currency correctly', () => {
      // Spanish locale uses different format: 1234,56 US$ (with non-breaking space)
      expect(component.formatCurrency(1234.56)).toMatch(/1234,56.*US\$/);
      expect(component.formatCurrency(0)).toMatch(/0,00.*US\$/);
    });

    it('should return correct field error for required', () => {
      component.form.get('accountId')?.markAsTouched();
      expect(component.getFieldError('accountId')).toBe('Cuenta es requerido');
    });

    it('should return correct field error for min amount', () => {
      component.form.patchValue({ amount: 0 });
      component.form.get('amount')?.markAsTouched();
      expect(component.getFieldError('amount')).toBe('El monto mínimo es $0.01');
    });

    it('should identify invalid touched fields', () => {
      const accountControl = component.form.get('accountId');
      accountControl?.markAsTouched();

      expect(component.isFieldInvalid('accountId')).toBeTruthy();
    });
  });
});
