package devsu.dev.ms_banking_services.controller;

import devsu.dev.ms_banking_services.dto.request.MovementRequest;
import devsu.dev.ms_banking_services.dto.response.ErrorResponse;
import devsu.dev.ms_banking_services.dto.response.MovementResponse;
import devsu.dev.ms_banking_services.service.MovementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/movimientos")
@RequiredArgsConstructor
@Tag(name = "Movements", description = "Transaction management API")
public class MovementController {

    private final MovementService movementService;

    @Operation(summary = "Create a new movement", description = "Creates a credit or debit transaction on an account")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Movement created successfully",
                    content = @Content(schema = @Schema(implementation = MovementResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid input, insufficient balance, or daily limit exceeded",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Account not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping
    public ResponseEntity<MovementResponse> create(@Valid @RequestBody MovementRequest request) {
        MovementResponse response = movementService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Operation(summary = "Get movement by ID", description = "Returns a movement by its ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Movement found",
                    content = @Content(schema = @Schema(implementation = MovementResponse.class))),
            @ApiResponse(responseCode = "404", description = "Movement not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/{id}")
    public ResponseEntity<MovementResponse> getById(
            @Parameter(description = "Movement ID") @PathVariable Long id) {
        MovementResponse response = movementService.getById(id);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Get all movements", description = "Returns a list of all movements")
    @ApiResponse(responseCode = "200", description = "List of movements retrieved successfully")
    @GetMapping
    public ResponseEntity<List<MovementResponse>> getAll() {
        List<MovementResponse> response = movementService.getAll();
        return ResponseEntity.ok(response);
    }
}
