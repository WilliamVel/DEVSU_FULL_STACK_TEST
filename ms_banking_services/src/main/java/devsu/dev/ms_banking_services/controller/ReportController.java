package devsu.dev.ms_banking_services.controller;

import devsu.dev.ms_banking_services.dto.response.ErrorResponse;
import devsu.dev.ms_banking_services.dto.response.ReportResponse;
import devsu.dev.ms_banking_services.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/reportes")
@RequiredArgsConstructor
@Tag(name = "Reports", description = "Account statement reports API")
public class ReportController {

    private final ReportService reportService;

    @Operation(summary = "Get account statement",
               description = "Returns account statement with all movements for a client within a date range")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Account statement generated successfully"),
            @ApiResponse(responseCode = "404", description = "Client not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping
    public ResponseEntity<?> getAccountStatement(
            @Parameter(description = "Client ID", required = true, example = "1")
            @RequestParam Long clienteId,
            @Parameter(description = "Start date (YYYY-MM-DD)", required = true, example = "2024-01-01")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @Parameter(description = "End date (YYYY-MM-DD)", required = true, example = "2024-01-31")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin,
            @Parameter(description = "Format (optional)", required = false, example = "pdf")
            @RequestParam(required = false) String formato) {

        if ("pdf".equalsIgnoreCase(formato)) {
            String base64Data = reportService.getAccountStatementPdf(clienteId, fechaInicio, fechaFin);
            return ResponseEntity.ok(java.util.Collections.singletonMap("base64Data", base64Data));
        }

        List<ReportResponse> response = reportService.getAccountStatement(clienteId, fechaInicio, fechaFin);
        return ResponseEntity.ok(response);
    }
}
