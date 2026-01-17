package devsu.dev.ms_banking_services.repository;

import devsu.dev.ms_banking_services.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for Client entity operations.
 */
@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {

    Optional<Client> findByClientId(String clientId);

    Optional<Client> findByIdentification(String identification);

    boolean existsByIdentification(String identification);
}
