package devsu.dev.ms_banking_services.service.impl;

import devsu.dev.ms_banking_services.dto.request.ClientRequest;
import devsu.dev.ms_banking_services.dto.response.ClientResponse;
import devsu.dev.ms_banking_services.entity.Client;
import devsu.dev.ms_banking_services.exception.BadRequestException;
import devsu.dev.ms_banking_services.exception.ResourceNotFoundException;
import devsu.dev.ms_banking_services.mapper.ClientMapper;
import devsu.dev.ms_banking_services.repository.ClientRepository;
import devsu.dev.ms_banking_services.service.ClientService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final ClientMapper clientMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public ClientResponse create(ClientRequest request) {
        log.info("Creating client with identification: {}", request.getIdentification());
        if (clientRepository.existsByIdentification(request.getIdentification())) {
            log.warn("Client already exists with identification: {}", request.getIdentification());
            throw new BadRequestException("Client with identification " + request.getIdentification() + " already exists");
        }

        Client client = clientMapper.toEntity(request);
        client.setPassword(passwordEncoder.encode(request.getPassword()));
        Client savedClient = clientRepository.save(client);
        log.info("Client created successfully with ID: {}", savedClient.getId());
        return clientMapper.toResponse(savedClient);
    }

    @Override
    @Transactional(readOnly = true)
    public ClientResponse getById(Long id) {
        log.info("Fetching client by ID: {}", id);
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Client not found with ID: {}", id);
                    return new ResourceNotFoundException("Client", id);
                });
        return clientMapper.toResponse(client);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClientResponse> getAll() {
        log.info("Fetching all clients");
        return clientRepository.findAll().stream()
                .map(clientMapper::toResponse)
                .toList();
    }

    @Override
    public ClientResponse update(Long id, ClientRequest request) {
        log.info("Updating client ID: {}", id);
        log.info("Updating client with identification: {}", request);
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Client not found with ID: {}", id);
                    return new ResourceNotFoundException("Client", id);
                });

        if (request.getIdentification() != null &&
                !request.getIdentification().equals(client.getIdentification())) {
            boolean identificationExists = clientRepository.existsByIdentification(request.getIdentification());
            if (identificationExists) {
                log.warn("Identification {} already in use", request.getIdentification());
                throw new BadRequestException("Client with identification " + request.getIdentification() + " already exists");
            }
        }

        String currentPassword = client.getPassword();
        clientMapper.updateEntity(request, client);
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            client.setPassword(passwordEncoder.encode(request.getPassword()));
        } else {
            client.setPassword(currentPassword);
        }
        Client updatedClient = clientRepository.save(client);
        log.info("Client updated successfully. ID: {}", updatedClient.getId());
        return clientMapper.toResponse(updatedClient);
    }

    @Override
    public void delete(Long id) {
        log.info("Soft deleting client ID: {}", id);
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Client not found with ID: {}", id);
                    return new ResourceNotFoundException("Client", id);
                });
        client.setStatus(false);
        clientRepository.save(client);
        log.info("Client soft deleted successfully. ID: {}", id);
    }
}
