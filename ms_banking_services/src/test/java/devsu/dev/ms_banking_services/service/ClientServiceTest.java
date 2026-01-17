package devsu.dev.ms_banking_services.service;

import devsu.dev.ms_banking_services.dto.request.ClientRequest;
import devsu.dev.ms_banking_services.dto.response.ClientResponse;
import devsu.dev.ms_banking_services.entity.Client;
import devsu.dev.ms_banking_services.mapper.ClientMapper;
import devsu.dev.ms_banking_services.repository.ClientRepository;
import devsu.dev.ms_banking_services.service.impl.ClientServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClientServiceTest {

    @Mock
    private ClientRepository clientRepository;

    @Mock
    private ClientMapper clientMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private ClientServiceImpl clientService;

    private ClientRequest clientRequest;
    private Client client;
    private ClientResponse clientResponse;

    @BeforeEach
    void setUp() {
        clientRequest = ClientRequest.builder()
                .name("John Doe")
                .gender("Male")
                .age(30)
                .identification("1234567890")
                .address("123 Main St")
                .phone("555-1234")
                .password("secret123")
                .build();

        client = new Client();
        client.setId(1L);
        client.setClientId("uuid-1234");
        client.setName("John Doe");
        client.setGender("Male");
        client.setAge(30);
        client.setIdentification("1234567890");
        client.setAddress("123 Main St");
        client.setPhone("555-1234");
        client.setPassword("secret123");
        client.setStatus(true);

        clientResponse = ClientResponse.builder()
                .id(1L)
                .clientId("uuid-1234")
                .name("John Doe")
                .gender("Male")
                .age(30)
                .identification("1234567890")
                .address("123 Main St")
                .phone("555-1234")
                .status(true)
                .build();
    }

    @Test
    @DisplayName("Should encrypt password when creating a new client")
    void shouldEncryptPasswordWhenCreatingClient() {
        String rawPassword = "secret123";
        String encodedPassword = "$2a$10$encodedPasswordHash";

        when(clientRepository.existsByIdentification(anyString())).thenReturn(false);
        when(clientMapper.toEntity(clientRequest)).thenReturn(client);
        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);
        when(clientRepository.save(any(Client.class))).thenReturn(client);
        when(clientMapper.toResponse(any(Client.class))).thenReturn(clientResponse);

        clientService.create(clientRequest);

        ArgumentCaptor<Client> clientCaptor = ArgumentCaptor.forClass(Client.class);
        verify(clientRepository).save(clientCaptor.capture());
        verify(passwordEncoder).encode(rawPassword);

        Client savedClient = clientCaptor.getValue();
        assertThat(savedClient.getPassword()).isEqualTo(encodedPassword);
    }

    @Test
    @DisplayName("Should encrypt password when updating client with new password")
    void shouldEncryptPasswordWhenUpdatingClientWithNewPassword() {
        String newRawPassword = "newPassword123";
        String encodedNewPassword = "$2a$10$newEncodedPasswordHash";

        ClientRequest updateRequest = ClientRequest.builder()
                .name("John Updated")
                .gender("Male")
                .age(31)
                .identification("1234567890")
                .address("456 New St")
                .phone("555-5678")
                .password(newRawPassword)
                .build();

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(passwordEncoder.encode(newRawPassword)).thenReturn(encodedNewPassword);
        when(clientRepository.save(any(Client.class))).thenReturn(client);
        when(clientMapper.toResponse(any(Client.class))).thenReturn(clientResponse);

        clientService.update(1L, updateRequest);

        ArgumentCaptor<Client> clientCaptor = ArgumentCaptor.forClass(Client.class);
        verify(clientRepository).save(clientCaptor.capture());
        verify(passwordEncoder).encode(newRawPassword);

        Client savedClient = clientCaptor.getValue();
        assertThat(savedClient.getPassword()).isEqualTo(encodedNewPassword);
    }

    @Test
    @DisplayName("Should keep existing password when updating client without password")
    void shouldKeepExistingPasswordWhenUpdatingWithoutPassword() {
        String existingEncodedPassword = "$2a$10$existingEncodedPassword";
        client.setPassword(existingEncodedPassword);

        ClientRequest updateRequest = ClientRequest.builder()
                .name("John Updated")
                .gender("Male")
                .age(31)
                .identification("1234567890")
                .address("456 New St")
                .phone("555-5678")
                .password(null)
                .build();

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(clientRepository.save(any(Client.class))).thenReturn(client);
        when(clientMapper.toResponse(any(Client.class))).thenReturn(clientResponse);

        clientService.update(1L, updateRequest);

        ArgumentCaptor<Client> clientCaptor = ArgumentCaptor.forClass(Client.class);
        verify(clientRepository).save(clientCaptor.capture());
        verify(passwordEncoder, never()).encode(anyString());

        Client savedClient = clientCaptor.getValue();
        assertThat(savedClient.getPassword()).isEqualTo(existingEncodedPassword);
    }

    @Test
    @DisplayName("Should keep existing password when updating client with empty password")
    void shouldKeepExistingPasswordWhenUpdatingWithEmptyPassword() {
        String existingEncodedPassword = "$2a$10$existingEncodedPassword";
        client.setPassword(existingEncodedPassword);

        ClientRequest updateRequest = ClientRequest.builder()
                .name("John Updated")
                .gender("Male")
                .age(31)
                .identification("1234567890")
                .address("456 New St")
                .phone("555-5678")
                .password("")
                .build();

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(clientRepository.save(any(Client.class))).thenReturn(client);
        when(clientMapper.toResponse(any(Client.class))).thenReturn(clientResponse);

        clientService.update(1L, updateRequest);

        ArgumentCaptor<Client> clientCaptor = ArgumentCaptor.forClass(Client.class);
        verify(clientRepository).save(clientCaptor.capture());
        verify(passwordEncoder, never()).encode(anyString());

        Client savedClient = clientCaptor.getValue();
        assertThat(savedClient.getPassword()).isEqualTo(existingEncodedPassword);
    }
}
