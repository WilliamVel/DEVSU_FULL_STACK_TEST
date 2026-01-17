import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ReportService } from './report.service';
import { Report, ReportFilter } from '@core/models';
import { environment } from '@env/environment';

describe('ReportService', () => {
  let service: ReportService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  const mockReport: Report = {
    date: '2024-01-15',
    client: 'John Doe',
    accountNumber: '123456789',
    type: 'SAVINGS',
    initialBalance: 1000,
    status: true,
    movement: 500,
    availableBalance: 1500
  };

  const mockFilter: ReportFilter = {
    clientId: 1,
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ReportService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getReport', () => {
    it('should fetch report data with filters', () => {
      const mockReports: Report[] = [
        mockReport,
        { ...mockReport, movement: -200, availableBalance: 1300 }
      ];

      service.getReport(mockFilter).subscribe(reports => {
        expect(reports).toEqual(mockReports);
        expect(reports.length).toBe(2);
      });

      const req = httpMock.expectOne(request =>
        request.url === `${apiUrl}/reportes` &&
        request.params.get('clienteId') === '1' &&
        request.params.get('fechaInicio') === '2024-01-01' &&
        request.params.get('fechaFin') === '2024-01-31'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockReports);
    });

    it('should return empty array when no data matches filter', () => {
      service.getReport(mockFilter).subscribe(reports => {
        expect(reports).toEqual([]);
      });

      const req = httpMock.expectOne(request =>
        request.url === `${apiUrl}/reportes`
      );
      req.flush([]);
    });

    it('should handle error when client not found', () => {
      const invalidFilter: ReportFilter = {
        clientId: 999,
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      };

      service.getReport(invalidFilter).subscribe({
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(request =>
        request.url === `${apiUrl}/reportes`
      );
      req.flush({ message: 'Client not found' }, { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getReportPdf', () => {
    it('should fetch report as base64 PDF', () => {
      const mockBase64 = 'JVBERi0xLjQKJeLjz9MKMyAwIG9iago8PC9UeXBlL1BhZ2U...';

      service.getReportPdf(mockFilter).subscribe(base64 => {
        expect(base64).toBe(mockBase64);
      });

      const req = httpMock.expectOne(request =>
        request.url === `${apiUrl}/reportes` &&
        request.params.get('formato') === 'pdf' &&
        request.params.get('clienteId') === '1'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockBase64);
    });

    it('should handle error when generating PDF', () => {
      service.getReportPdf(mockFilter).subscribe({
        error: (error) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpMock.expectOne(request =>
        request.url === `${apiUrl}/reportes` &&
        request.params.get('formato') === 'pdf'
      );
      req.flush({ message: 'Error generating PDF' }, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('downloadPdf', () => {
    let mockLink: { href: string; download: string; click: jest.Mock };

    beforeEach(() => {
      mockLink = {
        href: '',
        download: '',
        click: jest.fn()
      };

      jest.spyOn(document, 'createElement').mockReturnValue(mockLink as unknown as HTMLAnchorElement);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should create and trigger download link', () => {
      const base64Data = btoa('test pdf content');
      const clientName = 'John Doe';

      service.downloadPdf(base64Data, clientName);

      expect(document.createElement).toHaveBeenCalledWith('a');
      expect(mockLink.click).toHaveBeenCalled();
    });

    it('should format filename correctly with client name and date', () => {
      const base64Data = btoa('test pdf content');
      const clientName = 'John Doe';

      service.downloadPdf(base64Data, clientName);

      expect(mockLink.download).toMatch(/^report-john-doe-\d{4}-\d{2}-\d{2}\.pdf$/);
    });

    it('should handle client names with spaces', () => {
      const base64Data = btoa('test pdf content');
      const clientName = 'Maria Jose Garcia';

      service.downloadPdf(base64Data, clientName);

      expect(mockLink.download).toMatch(/^report-maria-jose-garcia-\d{4}-\d{2}-\d{2}\.pdf$/);
    });
  });
});
