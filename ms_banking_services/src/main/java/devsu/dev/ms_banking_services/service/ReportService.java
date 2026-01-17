package devsu.dev.ms_banking_services.service;

import devsu.dev.ms_banking_services.dto.response.ReportResponse;

import java.time.LocalDate;
import java.util.List;

public interface ReportService {

    List<ReportResponse> getAccountStatement(Long clientId, LocalDate startDate, LocalDate endDate);

    String getAccountStatementPdf(Long clientId, LocalDate startDate, LocalDate endDate);
}
