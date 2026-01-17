package devsu.dev.ms_banking_services.service;

import devsu.dev.ms_banking_services.dto.request.MovementRequest;
import devsu.dev.ms_banking_services.dto.response.MovementResponse;
import devsu.dev.ms_banking_services.entity.Account;
import devsu.dev.ms_banking_services.entity.AccountType;
import devsu.dev.ms_banking_services.entity.Client;
import devsu.dev.ms_banking_services.entity.Movement;
import devsu.dev.ms_banking_services.entity.MovementType;
import devsu.dev.ms_banking_services.exception.DailyLimitExceededException;
import devsu.dev.ms_banking_services.exception.InsufficientBalanceException;
import devsu.dev.ms_banking_services.exception.ResourceNotFoundException;
import devsu.dev.ms_banking_services.mapper.MovementMapper;
import devsu.dev.ms_banking_services.repository.AccountRepository;
import devsu.dev.ms_banking_services.repository.MovementRepository;
import devsu.dev.ms_banking_services.service.impl.MovementServiceImpl;
import devsu.dev.ms_banking_services.strategy.MovementStrategy;
import devsu.dev.ms_banking_services.strategy.MovementStrategyFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MovementServiceTest {

    @Mock
    private MovementRepository movementRepository;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private MovementMapper movementMapper;

    @Mock
    private MovementStrategyFactory strategyFactory;

    @Mock
    private MovementStrategy movementStrategy;

    @InjectMocks
    private MovementServiceImpl movementService;

    private Account account;
    private Client client;
    private Movement movement;
    private MovementRequest creditRequest;
    private MovementRequest debitRequest;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(movementService, "dailyLimit", new BigDecimal("1000"));

        client = new Client();
        client.setId(1L);
        client.setName("John Doe");
        client.setIdentification("1234567890");

        account = Account.builder()
                .id(1L)
                .number("123456")
                .type(AccountType.SAVINGS)
                .initialBalance(new BigDecimal("500"))
                .currentBalance(new BigDecimal("500"))
                .status(true)
                .client(client)
                .build();

        movement = Movement.builder()
                .id(1L)
                .date(LocalDateTime.now())
                .movementType(MovementType.CREDIT)
                .amount(new BigDecimal("100"))
                .balance(new BigDecimal("600"))
                .account(account)
                .build();

        creditRequest = MovementRequest.builder()
                .accountId(1L)
                .movementType("CREDIT")
                .amount(new BigDecimal("100"))
                .build();

        debitRequest = MovementRequest.builder()
                .accountId(1L)
                .movementType("DEBIT")
                .amount(new BigDecimal("100"))
                .build();
    }

    @Test
    @DisplayName("Should create credit movement successfully")
    void shouldCreateCreditMovementSuccessfully() {
        MovementResponse expectedResponse = MovementResponse.builder()
                .id(1L)
                .movementType("CREDIT")
                .amount(new BigDecimal("100"))
                .balance(new BigDecimal("600"))
                .accountNumber("123456")
                .build();

        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(strategyFactory.getStrategy(any())).thenReturn(movementStrategy);
        when(movementStrategy.normalizeAmount(any())).thenReturn(new BigDecimal("100"));
        when(movementStrategy.calculateNewBalance(any(), any())).thenReturn(new BigDecimal("600"));
        when(movementMapper.toEntity(creditRequest)).thenReturn(movement);
        when(movementRepository.save(any(Movement.class))).thenReturn(movement);
        when(movementMapper.toResponse(movement)).thenReturn(expectedResponse);

        MovementResponse result = movementService.create(creditRequest);

        assertThat(result).isNotNull();
        assertThat(result.getMovementType()).isEqualTo("CREDIT");
        assertThat(result.getAmount()).isEqualByComparingTo(new BigDecimal("100"));
        verify(accountRepository).save(account);
        verify(movementRepository).save(any(Movement.class));
    }

    @Test
    @DisplayName("Should create debit movement successfully")
    void shouldCreateDebitMovementSuccessfully() {
        Movement debitMovement = Movement.builder()
                .id(2L)
                .date(LocalDateTime.now())
                .movementType(MovementType.DEBIT)
                .amount(new BigDecimal("-100"))
                .balance(new BigDecimal("400"))
                .account(account)
                .build();

        MovementResponse expectedResponse = MovementResponse.builder()
                .id(2L)
                .movementType("DEBIT")
                .amount(new BigDecimal("-100"))
                .balance(new BigDecimal("400"))
                .accountNumber("123456")
                .build();

        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(strategyFactory.getStrategy(any())).thenReturn(movementStrategy);
        when(movementStrategy.normalizeAmount(any())).thenReturn(new BigDecimal("-100"));
        when(movementStrategy.calculateNewBalance(any(), any())).thenReturn(new BigDecimal("400"));
        when(movementMapper.toEntity(debitRequest)).thenReturn(debitMovement);
        when(movementRepository.sumDebitsOfDay(eq(1L), any(), any())).thenReturn(BigDecimal.ZERO);
        when(movementRepository.save(any(Movement.class))).thenReturn(debitMovement);
        when(movementMapper.toResponse(debitMovement)).thenReturn(expectedResponse);

        MovementResponse result = movementService.create(debitRequest);

        assertThat(result).isNotNull();
        assertThat(result.getMovementType()).isEqualTo("DEBIT");
        verify(accountRepository).save(account);
    }

    @Test
    @DisplayName("Should throw InsufficientBalanceException when balance is not enough")
    void shouldThrowInsufficientBalanceException() {
        account.setCurrentBalance(new BigDecimal("50"));

        Movement debitMovement = Movement.builder()
                .movementType(MovementType.DEBIT)
                .amount(new BigDecimal("100"))
                .build();

        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(movementMapper.toEntity(debitRequest)).thenReturn(debitMovement);
        when(strategyFactory.getStrategy(any())).thenReturn(movementStrategy);
        doThrow(new InsufficientBalanceException("Saldo no disponible"))
                .when(movementStrategy).validate(any(), any(), any(), any());

        assertThatThrownBy(() -> movementService.create(debitRequest))
                .isInstanceOf(InsufficientBalanceException.class)
                .hasMessage("Saldo no disponible");

        verify(movementRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should throw DailyLimitExceededException when daily limit is exceeded")
    void shouldThrowDailyLimitExceededException() {
        MovementRequest largeDebitRequest = MovementRequest.builder()
                .accountId(1L)
                .movementType("DEBIT")
                .amount(new BigDecimal("200"))
                .build();

        Movement debitMovement = Movement.builder()
                .movementType(MovementType.DEBIT)
                .amount(new BigDecimal("200"))
                .build();

        account.setCurrentBalance(new BigDecimal("2000"));

        when(accountRepository.findById(1L)).thenReturn(Optional.of(account));
        when(movementMapper.toEntity(largeDebitRequest)).thenReturn(debitMovement);
        when(movementRepository.sumDebitsOfDay(eq(1L), any(), any())).thenReturn(new BigDecimal("900"));
        when(strategyFactory.getStrategy(any())).thenReturn(movementStrategy);
        doThrow(new DailyLimitExceededException("Cupo diario Excedido"))
                .when(movementStrategy).validate(any(), any(), any(), any());

        assertThatThrownBy(() -> movementService.create(largeDebitRequest))
                .isInstanceOf(DailyLimitExceededException.class)
                .hasMessage("Cupo diario Excedido");

        verify(movementRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when account does not exist")
    void shouldThrowResourceNotFoundExceptionWhenAccountNotFound() {
        when(accountRepository.findById(1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> movementService.create(creditRequest))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Account");

        verify(movementRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should get movement by ID successfully")
    void shouldGetMovementByIdSuccessfully() {
        MovementResponse expectedResponse = MovementResponse.builder()
                .id(1L)
                .movementType("CREDIT")
                .amount(new BigDecimal("100"))
                .balance(new BigDecimal("600"))
                .build();

        when(movementRepository.findById(1L)).thenReturn(Optional.of(movement));
        when(movementMapper.toResponse(movement)).thenReturn(expectedResponse);

        MovementResponse result = movementService.getById(1L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when movement not found")
    void shouldThrowResourceNotFoundExceptionWhenMovementNotFound() {
        when(movementRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> movementService.getById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Movement");
    }
}
