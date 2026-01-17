import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ClientFormComponent } from './client-form.component';
import { ClientService } from '../../services/client.service';
import { AlertService } from '@shared/services';
import { Client } from '@core/models';

describe('ClientFormComponent', () => {
  let component: ClientFormComponent;
  let fixture: ComponentFixture<ClientFormComponent>;
  let clientService: jest.Mocked<ClientService>;
  let alertService: jest.Mocked<AlertService>;
  let router: Router;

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

  const createComponent = async (routeParams: { id?: string } = {}) => {
    const clientServiceMock = {
      getById: jest.fn(),
      create: jest.fn(),
      update: jest.fn()
    };

    const alertServiceMock = {
      success: jest.fn(),
      error: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ClientFormComponent, ReactiveFormsModule],
      providers: [
        provideRouter([
          { path: 'clients', component: ClientFormComponent },
          { path: 'clients/create', component: ClientFormComponent },
          { path: 'clients/edit/:id', component: ClientFormComponent }
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ClientService, useValue: clientServiceMock },
        { provide: AlertService, useValue: alertServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => routeParams[key as keyof typeof routeParams] || null
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ClientFormComponent);
    component = fixture.componentInstance;
    clientService = TestBed.inject(ClientService) as jest.Mocked<ClientService>;
    alertService = TestBed.inject(AlertService) as jest.Mocked<AlertService>;
    router = TestBed.inject(Router);
  };

  describe('Create Mode', () => {
    beforeEach(async () => {
      await createComponent();
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize form with empty values', () => {
      expect(component.form.get('name')?.value).toBe('');
      expect(component.form.get('gender')?.value).toBe('');
      expect(component.form.get('age')?.value).toBeNull();
      expect(component.form.get('identification')?.value).toBe('');
    });

    it('should be in create mode', () => {
      expect(component.isEditMode).toBeFalsy();
      expect(component.clientId).toBeNull();
    });

    it('should require password in create mode', () => {
      const passwordControl = component.form.get('password');
      passwordControl?.setValue('');
      passwordControl?.markAsTouched();
      expect(passwordControl?.valid).toBeFalsy();
    });

    it('should validate required fields', () => {
      component.form.patchValue({
        name: '',
        gender: '',
        age: null,
        identification: ''
      });

      expect(component.form.valid).toBeFalsy();
      expect(component.form.get('name')?.errors?.['required']).toBeTruthy();
      expect(component.form.get('gender')?.errors?.['required']).toBeTruthy();
    });

    it('should validate age range', () => {
      component.form.patchValue({ age: -5 });
      expect(component.form.get('age')?.errors?.['min']).toBeTruthy();

      component.form.patchValue({ age: 200 });
      expect(component.form.get('age')?.errors?.['max']).toBeTruthy();

      component.form.patchValue({ age: 30 });
      expect(component.form.get('age')?.errors).toBeNull();
    });

    it('should create client on valid form submission', fakeAsync(() => {
      clientService.create.mockReturnValue(of(mockClient));
      const navigateSpy = jest.spyOn(router, 'navigate');

      component.form.patchValue({
        name: 'John Doe',
        gender: 'Male',
        age: 30,
        identification: '1234567890',
        address: '123 Main St',
        phone: '555-1234',
        password: 'password123'
      });

      component.onSubmit();
      tick();

      expect(clientService.create).toHaveBeenCalled();
      expect(alertService.success).toHaveBeenCalledWith('Cliente creado exitosamente');
      expect(navigateSpy).toHaveBeenCalledWith(['/clients']);
    }));

    it('should not submit invalid form', () => {
      component.onSubmit();

      expect(clientService.create).not.toHaveBeenCalled();
    });

    it('should handle create error', fakeAsync(() => {
      clientService.create.mockReturnValue(throwError(() => new Error('Create failed')));

      component.form.patchValue({
        name: 'John Doe',
        gender: 'Male',
        age: 30,
        identification: '1234567890',
        password: 'password123'
      });

      component.onSubmit();
      tick();

      expect(alertService.error).toHaveBeenCalledWith('Create failed');
      expect(component.submitting).toBeFalsy();
    }));
  });

  describe('Edit Mode', () => {
    beforeEach(async () => {
      await createComponent({ id: '1' });
      clientService.getById.mockReturnValue(of(mockClient));
      fixture.detectChanges();
    });

    it('should be in edit mode', () => {
      expect(component.isEditMode).toBeTruthy();
      expect(component.clientId).toBe(1);
    });

    it('should load client data', () => {
      expect(clientService.getById).toHaveBeenCalledWith(1);
      expect(component.form.get('name')?.value).toBe('John Doe');
      expect(component.form.get('gender')?.value).toBe('Male');
      expect(component.form.get('age')?.value).toBe(30);
    });

    it('should not require password in edit mode', () => {
      const passwordControl = component.form.get('password');
      passwordControl?.setValue('');
      expect(passwordControl?.valid).toBeTruthy();
    });

    it('should update client on valid form submission', fakeAsync(() => {
      clientService.update.mockReturnValue(of(mockClient));
      const navigateSpy = jest.spyOn(router, 'navigate');

      component.form.patchValue({ name: 'John Updated' });
      component.onSubmit();
      tick();

      expect(clientService.update).toHaveBeenCalledWith(1, expect.any(Object));
      expect(alertService.success).toHaveBeenCalledWith('Cliente actualizado exitosamente');
      expect(navigateSpy).toHaveBeenCalledWith(['/clients']);
    }));

    it('should handle load error and navigate back', fakeAsync(() => {
      // Simulate loading error using already configured component
      clientService.getById.mockReturnValue(throwError(() => new Error('Not found')));
      const navigateSpy = jest.spyOn(router, 'navigate');

      // Manually trigger loadClient to simulate error
      (component as any).loadClient(999);
      tick();

      expect(alertService.error).toHaveBeenCalledWith('Not found');
      expect(navigateSpy).toHaveBeenCalledWith(['/clients']);
    }));
  });

  describe('Form Validation Helpers', () => {
    beforeEach(async () => {
      await createComponent();
      fixture.detectChanges();
    });

    it('should return true for invalid touched field', () => {
      const nameControl = component.form.get('name');
      nameControl?.markAsTouched();

      expect(component.isFieldInvalid('name')).toBeTruthy();
    });

    it('should return false for valid field', () => {
      component.form.patchValue({ name: 'John Doe' });

      expect(component.isFieldInvalid('name')).toBeFalsy();
    });

    it('should return correct error message for required field', () => {
      const nameControl = component.form.get('name');
      nameControl?.markAsTouched();

      expect(component.getFieldError('name')).toContain('requerido');
    });

    it('should return correct error message for min length', () => {
      component.form.patchValue({ password: 'ab' });
      const passwordControl = component.form.get('password');
      passwordControl?.markAsTouched();

      expect(component.getFieldError('password')).toContain('Mínimo');
    });

    it('should return correct error message for max length', () => {
      component.form.patchValue({ name: 'a'.repeat(101) });
      const nameControl = component.form.get('name');
      nameControl?.markAsTouched();

      expect(component.getFieldError('name')).toContain('Máximo');
    });
  });
});
