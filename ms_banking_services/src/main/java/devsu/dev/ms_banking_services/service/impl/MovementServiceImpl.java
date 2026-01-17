package devsu.dev.ms_banking_services.service.impl;

import devsu.dev.ms_banking_services.dto.request.MovementRequest;
import devsu.dev.ms_banking_services.dto.response.MovementResponse;
import devsu.dev.ms_banking_services.entity.Account;
import devsu.dev.ms_banking_services.entity.Movement;
import devsu.dev.ms_banking_services.entity.MovementType;
import devsu.dev.ms_banking_services.exception.ResourceNotFoundException;
import devsu.dev.ms_banking_services.mapper.MovementMapper;
import devsu.dev.ms_banking_services.repository.AccountRepository;
import devsu.dev.ms_banking_services.repository.MovementRepository;
import devsu.dev.ms_banking_services.service.MovementService;
import devsu.dev.ms_banking_services.strategy.MovementStrategy;
import devsu.dev.ms_banking_services.strategy.MovementStrategyFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Implementation of MovementService using Strategy Pattern.
 * Delegates movement-specific logic to appropriate strategy implementations.
 */
@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class MovementServiceImpl implements MovementService {

    @Value("${bank.daily-withdrawal-limit:1000}")
    private BigDecimal dailyLimit;

    private final MovementRepository movementRepository;
    private final AccountRepository accountRepository;
    private final MovementMapper movementMapper;
    private final MovementStrategyFactory strategyFactory;

    @Override
    public MovementResponse create(MovementRequest request) {
        log.info("Creating movement for account ID: {}, Type: {}, Amount: {}",
                request.getAccountId(), request.getMovementType(), request.getAmount());

        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> {
                    log.error("Account not found with ID: {}", request.getAccountId());
                    return new ResourceNotFoundException("Account", request.getAccountId());
                });

        Movement movement = movementMapper.toEntity(request);
        MovementType type = movement.getMovementType();

        MovementStrategy strategy = strategyFactory.getStrategy(type);
        BigDecimal totalDebitsToday = getTotalDebitsToday(account.getId());
        strategy.validate(account, request.getAmount(), totalDebitsToday, dailyLimit);
        BigDecimal normalizedAmount = strategy.normalizeAmount(request.getAmount());
        BigDecimal newBalance = strategy.calculateNewBalance(account.getCurrentBalance(), request.getAmount());
        movement.setAmount(normalizedAmount);
        movement.setBalance(newBalance);
        movement.setAccount(account);
        movement.setDate(LocalDateTime.now());

        account.setCurrentBalance(newBalance);
        accountRepository.save(account);

        Movement savedMovement = movementRepository.save(movement);
        log.info("Movement created successfully with ID: {}, New Balance: {}", savedMovement.getId(), newBalance);

        return movementMapper.toResponse(savedMovement);
    }

    private BigDecimal getTotalDebitsToday(Long accountId) {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(23, 59, 59, 999999999);
        return movementRepository.sumDebitsOfDay(accountId, startOfDay, endOfDay);
    }

    @Override
    @Transactional(readOnly = true)
    public MovementResponse getById(Long id) {
        log.info("Fetching movement by ID: {}", id);
        Movement movement = movementRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Movement not found with ID: {}", id);
                    return new ResourceNotFoundException("Movement", id);
                });
        return movementMapper.toResponse(movement);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MovementResponse> getAll() {
        log.info("Fetching all movements");
        return movementRepository.findAll().stream()
                .map(movementMapper::toResponse)
                .toList();
    }
}
