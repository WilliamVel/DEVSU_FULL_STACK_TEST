package devsu.dev.ms_banking_services.service.impl;

import devsu.dev.ms_banking_services.dto.response.ReportResponse;
import devsu.dev.ms_banking_services.entity.Movement;
import devsu.dev.ms_banking_services.exception.ResourceNotFoundException;
import devsu.dev.ms_banking_services.repository.ClientRepository;
import devsu.dev.ms_banking_services.repository.MovementRepository;
import devsu.dev.ms_banking_services.service.ReportService;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class ReportServiceImpl implements ReportService {

    private final MovementRepository movementRepository;
    private final ClientRepository clientRepository;

    @Override
    public List<ReportResponse> getAccountStatement(Long clientId, LocalDate startDate, LocalDate endDate) {
        log.info("Generating account statement for Client ID: {} from {} to {}", clientId, startDate, endDate);
        if (!clientRepository.existsById(clientId)) {
            log.error("Client not found with ID: {}", clientId);
            throw new ResourceNotFoundException("Client", clientId);
        }

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59, 999999999);

        List<Movement> movements = movementRepository.findByClientIdAndDateBetween(
                clientId, startDateTime, endDateTime);

        log.info("Found {} movements for the statement", movements.size());
        return movements.stream()
                .map(this::toReportResponse)
                .toList();
    }

    @Override
    public String getAccountStatementPdf(Long clientId, LocalDate startDate, LocalDate endDate) {
        List<ReportResponse> reportData = getAccountStatement(clientId, startDate, endDate);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();
            addReportHeader(document, clientId, startDate, endDate);
            document.add(buildTable(reportData));
            document.close();
            return Base64.getEncoder().encodeToString(out.toByteArray());
        } catch (Exception e) {
            log.error("Error generating PDF report", e);
            throw new RuntimeException("Error generating PDF report", e);
        }
    }

    private void addReportHeader(Document document, Long clientId, LocalDate startDate, LocalDate endDate) throws DocumentException {
        document.add(new Paragraph("Estado de cuenta"));
        document.add(new Paragraph("ID del cliente: " + clientId));
        document.add(new Paragraph("Rango de fechas: " + startDate + " a " + endDate));
        document.add(new Paragraph(" "));
    }

    private PdfPTable buildTable(List<ReportResponse> reportData) {
        PdfPTable table = new PdfPTable(8);
        table.setWidthPercentage(100);
        java.util.stream.Stream.of("Fecha","Cliente","Cuenta","Tipo","Sal. Inicial","Estado","Movimiento","Sal. Disponible")
                .forEach(table::addCell);
        for (ReportResponse item : reportData) {
            table.addCell(item.getDate().toString());
            table.addCell(item.getClient());
            table.addCell(item.getAccountNumber());
            table.addCell(item.getType());
            table.addCell(String.valueOf(item.getInitialBalance()));
            table.addCell(String.valueOf(item.getStatus()));
            table.addCell(String.valueOf(item.getMovement()));
            table.addCell(String.valueOf(item.getAvailableBalance()));
        }
        return table;
    }

    private ReportResponse toReportResponse(Movement movement) {
        return ReportResponse.builder()
                .date(movement.getDate())
                .client(movement.getAccount().getClient().getName())
                .accountNumber(movement.getAccount().getNumber())
                .type(movement.getAccount().getType().name())
                .initialBalance(movement.getAccount().getInitialBalance())
                .status(movement.getAccount().getStatus())
                .movement(movement.getAmount())
                .availableBalance(movement.getBalance())
                .build();
    }
}
