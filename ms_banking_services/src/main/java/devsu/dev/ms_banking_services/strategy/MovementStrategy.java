package devsu.dev.ms_banking_services.strategy;

import devsu.dev.ms_banking_services.entity.Account;

import java.math.BigDecimal;

/**
 * Strategy interface for movement operations.
 * Implements the Strategy Design Pattern for handling different types of movements.
 */
public interface MovementStrategy {

    /**
     * Calculate the new balance after applying the movement.
     *
     * @param currentBalance the current account balance
     * @param amount the movement amount
     * @return the new balance after the movement
     */
    BigDecimal calculateNewBalance(BigDecimal currentBalance, BigDecimal amount);

    /**
     * Validate if the movement can be performed.
     *
     * @param account the account to validate
     * @param amount the movement amount
     * @param totalDebitsToday total debits already made today (for debit operations)
     * @param dailyLimit the daily withdrawal limit
     */
    void validate(Account account, BigDecimal amount, BigDecimal totalDebitsToday, BigDecimal dailyLimit);

    /**
     * Get the normalized amount (positive for credit, negative for debit).
     *
     * @param amount the original amount
     * @return the normalized amount
     */
    BigDecimal normalizeAmount(BigDecimal amount);
}
