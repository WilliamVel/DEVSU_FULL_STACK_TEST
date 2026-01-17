package devsu.dev.ms_banking_services.service;

import devsu.dev.ms_banking_services.dto.request.ClientRequest;
import devsu.dev.ms_banking_services.dto.response.ClientResponse;

import java.util.List;

public interface ClientService {

    ClientResponse create(ClientRequest request);

    ClientResponse getById(Long id);

    List<ClientResponse> getAll();

    ClientResponse update(Long id, ClientRequest request);

    void delete(Long id);
}
