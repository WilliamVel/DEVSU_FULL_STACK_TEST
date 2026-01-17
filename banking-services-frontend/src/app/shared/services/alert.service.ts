import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AlertType = 'success' | 'error' | 'warning' | 'info';

export interface Alert {
  id: string;
  type: AlertType;
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private alerts$ = new BehaviorSubject<Alert[]>([]);
  readonly alerts = this.alerts$.asObservable();

  private generateId(): string {
    return Math.random().toString(36).substring(2, 9);
  }

  show(message: string, type: AlertType = 'info', duration = 5000): void {
    const alert: Alert = {
      id: this.generateId(),
      type,
      message,
      duration
    };

    this.alerts$.next([...this.alerts$.value, alert]);

    if (duration > 0) {
      setTimeout(() => this.remove(alert.id), duration);
    }
  }

  success(message: string, duration = 5000): void {
    this.show(message, 'success', duration);
  }

  error(message: string, duration = 7000): void {
    this.show(message, 'error', duration);
  }

  warning(message: string, duration = 5000): void {
    this.show(message, 'warning', duration);
  }

  info(message: string, duration = 5000): void {
    this.show(message, 'info', duration);
  }

  remove(id: string): void {
    this.alerts$.next(this.alerts$.value.filter(a => a.id !== id));
  }

  clear(): void {
    this.alerts$.next([]);
  }
}
