package devsu.dev.ms_banking_services.service.impl;

import devsu.dev.ms_banking_services.dto.request.AccountRequest;
import devsu.dev.ms_banking_services.dto.response.AccountResponse;
import devsu.dev.ms_banking_services.entity.Account;
import devsu.dev.ms_banking_services.entity.Client;
import devsu.dev.ms_banking_services.exception.BadRequestException;
import devsu.dev.ms_banking_services.exception.ResourceNotFoundException;
import devsu.dev.ms_banking_services.mapper.AccountMapper;
import devsu.dev.ms_banking_services.repository.AccountRepository;
import devsu.dev.ms_banking_services.repository.ClientRepository;
import devsu.dev.ms_banking_services.service.AccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final ClientRepository clientRepository;
    private final AccountMapper accountMapper;

    @Override
    public AccountResponse create(AccountRequest request) {
        log.info("Creating account with number: {}", request.getNumber());
        if (accountRepository.existsByNumber(request.getNumber())) {
            log.warn("Attempt to create account with existing number: {}", request.getNumber());
            throw new BadRequestException("Account with number " + request.getNumber() + " already exists");
        }

        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> {
                    log.error("Client not found with ID: {}", request.getClientId());
                    return new ResourceNotFoundException("Client", request.getClientId());
                });

        Account account = accountMapper.toEntity(request);
        account.setClient(client);

        Account savedAccount = accountRepository.save(account);
        log.info("Account created successfully with ID: {}", savedAccount.getId());
        return accountMapper.toResponse(savedAccount);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse getById(Long id) {
        log.info("Fetching account by ID: {}", id);
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Account not found with ID: {}", id);
                    return new ResourceNotFoundException("Account", id);
                });
        return accountMapper.toResponse(account);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountResponse> getAll() {
        log.info("Fetching all accounts");
        return accountRepository.findAll().stream()
                .map(accountMapper::toResponse)
                .toList();
    }


    @Override
    public AccountResponse update(Long id, AccountRequest request) {
        log.info("Updating account ID: {}", id);
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Account not found with ID: {}", id);
                    return new ResourceNotFoundException("Account", id);
                });

        accountRepository.findByNumber(request.getNumber())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    log.warn("Account number {} already in use by another account", request.getNumber());
                    throw new BadRequestException("Account with number " + request.getNumber() + " already exists");
                });

        if (!account.getClient().getId().equals(request.getClientId())) {
            log.info("Updating client for account ID: {} to client ID: {}", id, request.getClientId());
            Client newClient = clientRepository.findById(request.getClientId())
                    .orElseThrow(() -> {
                        log.error("Client not found with ID: {}", request.getClientId());
                        return new ResourceNotFoundException("Client", request.getClientId());
                    });
            account.setClient(newClient);
        }

        accountMapper.updateEntity(request, account);
        Account updatedAccount = accountRepository.save(account);
        log.info("Account updated successfully. ID: {}", updatedAccount.getId());
        return accountMapper.toResponse(updatedAccount);
    }

    @Override
    public void delete(Long id) {
        log.info("Soft deleting account ID: {}", id);
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Account not found with ID: {}", id);
                    return new ResourceNotFoundException("Account", id);
                });
        account.setStatus(false);
        accountRepository.save(account);
        log.info("Account soft deleted successfully. ID: {}", id);
    }
}
