package devsu.dev.ms_banking_services.strategy;

import devsu.dev.ms_banking_services.entity.Account;
import devsu.dev.ms_banking_services.exception.DailyLimitExceededException;
import devsu.dev.ms_banking_services.exception.InsufficientBalanceException;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Strategy implementation for debit movements.
 * Debits subtract money from the account balance.
 * Validates sufficient balance and daily withdrawal limit.
 */
@Component("DEBIT")
public class DebitStrategy implements MovementStrategy {

    @Override
    public BigDecimal calculateNewBalance(BigDecimal currentBalance, BigDecimal amount) {
        return currentBalance.subtract(amount.abs());
    }

    @Override
    public void validate(Account account, BigDecimal amount, BigDecimal totalDebitsToday, BigDecimal dailyLimit) {
        BigDecimal absoluteAmount = amount.abs();

        if (account.getCurrentBalance().compareTo(absoluteAmount) < 0) {
            throw new InsufficientBalanceException();
        }

        if (totalDebitsToday.add(absoluteAmount).compareTo(dailyLimit) > 0) {
            throw new DailyLimitExceededException();
        }
    }

    @Override
    public BigDecimal normalizeAmount(BigDecimal amount) {
        return amount.abs().negate();
    }
}
