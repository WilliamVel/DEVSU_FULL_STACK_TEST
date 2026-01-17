import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ReportService } from '../../services/report.service';
import { ClientService } from '../../../clients/services/client.service';
import { Report, Client } from '@core/models';
import { AlertService } from '@shared/services';
import {
  formatCurrency as formatCurrencyUtil,
  formatDate as formatDateUtil,
  formatDateForInput,
  getAccountTypeLabel as getAccountTypeLabelUtil
} from '@shared';

@Component({
  selector: 'app-report-view',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './report-view.component.html',
  styleUrl: './report-view.component.css'
})
export class ReportViewComponent implements OnInit {
  private fb = inject(FormBuilder);
  private reportService = inject(ReportService);
  private clientService = inject(ClientService);
  private alertService = inject(AlertService);

  filterForm!: FormGroup;
  clients: Client[] = [];
  loadingClients = false;
  reportData: Report[] = [];
  loading = false;
  downloadingPdf = false;
  hasSearched = false;
  selectedClientName = '';

  ngOnInit(): void {
    this.initForm();
    this.loadClients();
  }

  private initForm(): void {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    this.filterForm = this.fb.group({
      clientId: [null, Validators.required],
      startDate: [formatDateForInput(firstDayOfMonth), Validators.required],
      endDate: [formatDateForInput(today), Validators.required]
    });
  }

  private loadClients(): void {
    this.loadingClients = true;
    this.clientService.getAll().subscribe({
      next: (clients) => {
        this.clients = clients.filter(c => c.status);
        this.loadingClients = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al cargar los clientes');
        this.loadingClients = false;
      }
    });
  }

  onSearch(): void {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    const formValue = this.filterForm.value;
    const selectedClient = this.clients.find(c => c.id === formValue.clientId);
    this.selectedClientName = selectedClient?.name || '';

    this.loading = true;
    this.hasSearched = true;

    this.reportService.getReport({
      clientId: formValue.clientId,
      startDate: formValue.startDate,
      endDate: formValue.endDate
    }).subscribe({
      next: (data) => {
        this.reportData = data;
        this.loading = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al generar el reporte');
        this.loading = false;
        this.reportData = [];
      }
    });
  }

  onDownloadPdf(): void {
    if (this.filterForm.invalid || this.reportData.length === 0) return;

    const formValue = this.filterForm.value;
    this.downloadingPdf = true;

    this.reportService.getReportPdf({
      clientId: formValue.clientId,
      startDate: formValue.startDate,
      endDate: formValue.endDate
    }).subscribe({
      next: (base64Data) => {
        this.reportService.downloadPdf(base64Data, this.selectedClientName);
        this.alertService.success('PDF descargado exitosamente');
        this.downloadingPdf = false;
      },
      error: (error) => {
        this.alertService.error(error.message || 'Error al descargar el PDF');
        this.downloadingPdf = false;
      }
    });
  }

  onClear(): void {
    this.initForm();
    this.reportData = [];
    this.hasSearched = false;
    this.selectedClientName = '';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.filterForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  formatCurrency(amount: number): string {
    return formatCurrencyUtil(amount);
  }

  formatDate(dateString: string): string {
    return formatDateUtil(dateString);
  }

  getAccountTypeLabel(type: string): string {
    return getAccountTypeLabelUtil(type);
  }

  getTotalCredits(): number {
    return this.reportData
      .filter(r => r.movement > 0)
      .reduce((sum, r) => sum + r.movement, 0);
  }

  getTotalDebits(): number {
    return this.reportData
      .filter(r => r.movement < 0)
      .reduce((sum, r) => sum + Math.abs(r.movement), 0);
  }

  getNetMovement(): number {
    return this.reportData.reduce((sum, r) => sum + r.movement, 0);
  }
}
