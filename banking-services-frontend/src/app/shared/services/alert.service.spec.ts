import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AlertService, Alert, AlertType } from './alert.service';

describe('AlertService', () => {
  let service: AlertService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AlertService]
    });
    service = TestBed.inject(AlertService);
  });

  afterEach(() => {
    service.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('show', () => {
    it('should add an alert to the list', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Test message', 'info');

      expect(alerts.length).toBe(1);
      expect(alerts[0].message).toBe('Test message');
      expect(alerts[0].type).toBe('info');
    });

    it('should generate unique id for each alert', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Message 1');
      service.show('Message 2');

      expect(alerts[0].id).not.toBe(alerts[1].id);
    });

    it('should auto-remove alert after duration', fakeAsync(() => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Test message', 'info', 1000);
      expect(alerts.length).toBe(1);

      tick(1000);
      expect(alerts.length).toBe(0);
    }));

    it('should not auto-remove alert when duration is 0', fakeAsync(() => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Persistent message', 'info', 0);

      tick(10000);
      expect(alerts.length).toBe(1);
    }));

    it('should use info as default type', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Test message');

      expect(alerts[0].type).toBe('info');
    });
  });

  describe('success', () => {
    it('should create success alert', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.success('Success message');

      expect(alerts[0].type).toBe('success');
      expect(alerts[0].message).toBe('Success message');
    });

    it('should use default duration of 5000ms', fakeAsync(() => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.success('Success message');
      expect(alerts.length).toBe(1);

      tick(4999);
      expect(alerts.length).toBe(1);

      tick(1);
      expect(alerts.length).toBe(0);
    }));

    it('should accept custom duration', fakeAsync(() => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.success('Success message', 2000);

      tick(2000);
      expect(alerts.length).toBe(0);
    }));
  });

  describe('error', () => {
    it('should create error alert', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.error('Error message');

      expect(alerts[0].type).toBe('error');
      expect(alerts[0].message).toBe('Error message');
    });

    it('should use default duration of 7000ms', fakeAsync(() => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.error('Error message');

      tick(6999);
      expect(alerts.length).toBe(1);

      tick(1);
      expect(alerts.length).toBe(0);
    }));
  });

  describe('warning', () => {
    it('should create warning alert', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.warning('Warning message');

      expect(alerts[0].type).toBe('warning');
      expect(alerts[0].message).toBe('Warning message');
    });
  });

  describe('info', () => {
    it('should create info alert', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.info('Info message');

      expect(alerts[0].type).toBe('info');
      expect(alerts[0].message).toBe('Info message');
    });
  });

  describe('remove', () => {
    it('should remove alert by id', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Message 1', 'info', 0);
      service.show('Message 2', 'info', 0);
      const idToRemove = alerts[0].id;

      service.remove(idToRemove);

      expect(alerts.length).toBe(1);
      expect(alerts[0].message).toBe('Message 2');
    });

    it('should do nothing when id not found', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Message 1', 'info', 0);
      const originalLength = alerts.length;

      service.remove('non-existent-id');

      expect(alerts.length).toBe(originalLength);
    });
  });

  describe('clear', () => {
    it('should remove all alerts', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Message 1', 'info', 0);
      service.show('Message 2', 'error', 0);
      service.show('Message 3', 'warning', 0);

      expect(alerts.length).toBe(3);

      service.clear();

      expect(alerts.length).toBe(0);
    });
  });

  describe('multiple alerts', () => {
    it('should handle multiple alerts simultaneously', () => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.success('Success');
      service.error('Error');
      service.warning('Warning');
      service.info('Info');

      expect(alerts.length).toBe(4);
      expect(alerts.map(a => a.type)).toEqual(['success', 'error', 'warning', 'info']);
    });

    it('should remove alerts independently', fakeAsync(() => {
      let alerts: Alert[] = [];
      service.alerts.subscribe(a => alerts = a);

      service.show('Quick', 'info', 1000);
      service.show('Slow', 'info', 3000);

      expect(alerts.length).toBe(2);

      tick(1000);
      expect(alerts.length).toBe(1);
      expect(alerts[0].message).toBe('Slow');

      tick(2000);
      expect(alerts.length).toBe(0);
    }));
  });
});
