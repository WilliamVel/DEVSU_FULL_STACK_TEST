package devsu.dev.ms_banking_services.repository;

import devsu.dev.ms_banking_services.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Account entity operations.
 */
@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByNumber(String number);

    List<Account> findByClientId(Long clientId);

    boolean existsByNumber(String number);
}
