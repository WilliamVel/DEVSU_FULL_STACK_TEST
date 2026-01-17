import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MovementService } from '../../services/movement.service';
import { Movement } from '@core/models';
import { AlertService } from '@shared/services';
import {
  formatDateTime,
  formatCurrency as formatCurrencyUtil,
  getMovementTypeLabel as getMovementTypeLabelUtil,
  getMovementTypeClass as getMovementTypeClassUtil,
  getAmountClass as getAmountClassUtil,
  formatAmountWithSign
} from '@shared';

@Component({
  selector: 'app-movement-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './movement-list.component.html',
  styleUrl: './movement-list.component.css'
})
export class MovementListComponent implements OnInit {
  private movementService = inject(MovementService);
  private alertService = inject(AlertService);

  movements: Movement[] = [];
  loading = false;

  ngOnInit(): void {
    this.loadMovements();
  }

  loadMovements(): void {
    this.loading = true;
    this.movementService.getAll().subscribe({
      next: (movements) => {
        this.movements = movements.sort((a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.loading = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al cargar los movimientos');
        this.loading = false;
      }
    });
  }

  formatDate(dateString: string): string {
    return formatDateTime(dateString);
  }

  formatCurrency(amount: number): string {
    return formatCurrencyUtil(amount);
  }

  getMovementTypeClass(type: string): string {
    return getMovementTypeClassUtil(type);
  }

  getMovementTypeLabel(type: string): string {
    return getMovementTypeLabelUtil(type);
  }

  getAmountClass(type: string): string {
    return getAmountClassUtil(type);
  }

  getAmountDisplay(movement: Movement): string {
    return formatAmountWithSign(movement.amount, movement.movementType);
  }
}
