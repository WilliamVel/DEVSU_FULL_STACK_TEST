package devsu.dev.ms_banking_services.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountRequest {

    @NotBlank(message = "Account number is mandatory")
    private String number;

    @NotBlank(message = "Account type is mandatory")
    private String type;

    @NotNull(message = "Initial balance is mandatory")
    @PositiveOrZero(message = "Initial balance cannot be negative")
    private BigDecimal initialBalance;

    @NotNull(message = "Client ID is mandatory")
    private Long clientId;
}
