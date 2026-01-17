import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiService } from '@core/services';
import { Report, ReportFilter } from '@core/models';
import { API_ENDPOINTS } from '@shared';

interface PdfResponse {
  base64Data: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private api = inject(ApiService);
  private endpoint = API_ENDPOINTS.REPORTS;

  getReport(filter: ReportFilter): Observable<Report[]> {
    const params = this.buildParams(filter);
    return this.api.get<Report[]>(this.endpoint, { params });
  }

  getReportPdf(filter: ReportFilter): Observable<string> {
    const params = this.buildParams(filter).set('formato', 'pdf');
    return this.api.get<PdfResponse>(this.endpoint, { params }).pipe(
      map(response => response.base64Data)
    );
  }

  private buildParams(filter: ReportFilter): HttpParams {
    return new HttpParams()
      .set('clienteId', filter.clientId.toString())
      .set('fechaInicio', filter.startDate)
      .set('fechaFin', filter.endDate);
  }

  downloadPdf(base64Data: string, clientName: string): void {
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    const date = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `report-${clientName.replace(/\s+/g, '-').toLowerCase()}-${date}.pdf`;
    link.click();

    window.URL.revokeObjectURL(url);
  }
}
