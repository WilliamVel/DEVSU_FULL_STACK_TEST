package devsu.dev.ms_banking_services.strategy;

import devsu.dev.ms_banking_services.entity.Account;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Strategy implementation for credit (deposit) movements.
 * Credits add money to the account balance.
 */
@Component("CREDIT")
public class CreditStrategy implements MovementStrategy {

    @Override
    public BigDecimal calculateNewBalance(BigDecimal currentBalance, BigDecimal amount) {
        return currentBalance.add(amount.abs());
    }

    @Override
    public void validate(Account account, BigDecimal amount, BigDecimal totalDebitsToday, BigDecimal dailyLimit) {
        // Credit operations have no restrictions
    }

    @Override
    public BigDecimal normalizeAmount(BigDecimal amount) {
        return amount.abs();
    }
}
