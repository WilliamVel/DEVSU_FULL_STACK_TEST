import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertService, Alert } from '../../services/alert.service';

@Component({
  selector: 'app-alert-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert-container.component.html',
  styleUrl: './alert-container.component.css'
})
export class AlertContainerComponent {
  private alertService = inject(AlertService);
  alerts$ = this.alertService.alerts;

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    return icons[type] || 'ℹ';
  }

  remove(id: string): void {
    this.alertService.remove(id);
  }

  trackById(index: number, alert: Alert): string {
    return alert.id;
  }
}
