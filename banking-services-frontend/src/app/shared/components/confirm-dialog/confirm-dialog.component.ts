import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent],
  template: `
    <app-modal
      [isOpen]="isOpen"
      [title]="title"
      [confirmText]="confirmText"
      [cancelText]="cancelText"
      [confirmClass]="confirmClass"
      [loading]="loading"
      size="sm"
      (closed)="onCancel()"
      (confirmed)="onConfirm()"
    >
      <p class="confirm-message">{{ message }}</p>
    </app-modal>
  `,
  styles: [`
    .confirm-message {
      margin: 0;
      color: #555;
      line-height: 1.5;
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() isOpen = false;
  @Input() title = 'Confirm';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';
  @Input() confirmClass = 'btn-danger';
  @Input() loading = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void {
    this.confirmed.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
