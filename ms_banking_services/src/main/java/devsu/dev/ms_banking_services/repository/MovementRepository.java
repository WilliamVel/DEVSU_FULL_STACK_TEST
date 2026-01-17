package devsu.dev.ms_banking_services.repository;

import devsu.dev.ms_banking_services.entity.Movement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository for Movement entity operations.
 */
@Repository
public interface MovementRepository extends JpaRepository<Movement, Long> {

    List<Movement> findByAccountIdOrderByDateDesc(Long accountId);

    /**
     * Find movements for a client within a date range (for reports).
     */
    @Query("SELECT m FROM Movement m JOIN m.account a WHERE a.client.id = :clientId " +
           "AND m.date BETWEEN :startDate AND :endDate ORDER BY m.date DESC")
    List<Movement> findByClientIdAndDateBetween(
            @Param("clientId") Long clientId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    /**
     * Sum of all debits for an account on a specific day.
     * Used to validate the $1000 daily withdrawal limit.
     */
    @Query("SELECT COALESCE(SUM(ABS(m.amount)), 0) FROM Movement m " +
           "WHERE m.account.id = :accountId AND m.movementType = 'DEBIT' " +
           "AND m.date BETWEEN :startOfDay AND :endOfDay")
    BigDecimal sumDebitsOfDay(
            @Param("accountId") Long accountId,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay);
}
