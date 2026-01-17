package devsu.dev.ms_banking_services.service;

import devsu.dev.ms_banking_services.dto.request.AccountRequest;
import devsu.dev.ms_banking_services.dto.response.AccountResponse;

import java.util.List;

public interface AccountService {

    AccountResponse create(AccountRequest request);

    AccountResponse getById(Long id);

    List<AccountResponse> getAll();

    AccountResponse update(Long id, AccountRequest request);

    void delete(Long id);
}
