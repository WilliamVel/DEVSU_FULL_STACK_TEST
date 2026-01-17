package devsu.dev.ms_banking_services.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovementRequest {

    @NotNull(message = "Account ID is mandatory")
    private Long accountId;

    @NotBlank(message = "Movement type is mandatory")
    private String movementType;

    @NotNull(message = "Amount is mandatory")
    private BigDecimal amount;
}
