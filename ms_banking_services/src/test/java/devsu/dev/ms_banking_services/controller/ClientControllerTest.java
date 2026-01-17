package devsu.dev.ms_banking_services.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import devsu.dev.ms_banking_services.dto.request.ClientRequest;
import devsu.dev.ms_banking_services.dto.response.ClientResponse;
import devsu.dev.ms_banking_services.exception.GlobalExceptionHandler;
import devsu.dev.ms_banking_services.exception.ResourceNotFoundException;
import devsu.dev.ms_banking_services.service.ClientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class ClientControllerTest {

    private MockMvc mockMvc;

    @Mock
    private ClientService clientService;

    @InjectMocks
    private ClientController clientController;

    private ObjectMapper objectMapper;
    private ClientRequest clientRequest;
    private ClientResponse clientResponse;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(clientController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
        objectMapper = new ObjectMapper();

        clientRequest = ClientRequest.builder()
                .name("John Doe")
                .gender("Male")
                .age(30)
                .identification("1234567890")
                .address("123 Main St")
                .phone("555-1234")
                .password("secret123")
                .build();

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
    @DisplayName("POST /clientes - Should create client successfully")
    void shouldCreateClientSuccessfully() throws Exception {
        when(clientService.create(any(ClientRequest.class))).thenReturn(clientResponse);

        mockMvc.perform(post("/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clientRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.name", is("John Doe")))
                .andExpect(jsonPath("$.identification", is("1234567890")))
                .andExpect(jsonPath("$.status", is(true)));

        verify(clientService).create(any(ClientRequest.class));
    }

    @Test
    @DisplayName("GET /clientes/{id} - Should get client by ID successfully")
    void shouldGetClientByIdSuccessfully() throws Exception {
        when(clientService.getById(1L)).thenReturn(clientResponse);

        mockMvc.perform(get("/clientes/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.name", is("John Doe")));

        verify(clientService).getById(1L);
    }

    @Test
    @DisplayName("GET /clientes/{id} - Should return 404 when client not found")
    void shouldReturnNotFoundWhenClientNotFound() throws Exception {
        when(clientService.getById(99L)).thenThrow(new ResourceNotFoundException("Client", 99L));

        mockMvc.perform(get("/clientes/{id}", 99L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("Client")));

        verify(clientService).getById(99L);
    }

    @Test
    @DisplayName("GET /clientes - Should get all clients successfully")
    void shouldGetAllClientsSuccessfully() throws Exception {
        ClientResponse client2 = ClientResponse.builder()
                .id(2L)
                .clientId("uuid-5678")
                .name("Jane Doe")
                .gender("Female")
                .age(25)
                .identification("0987654321")
                .status(true)
                .build();

        List<ClientResponse> clients = Arrays.asList(clientResponse, client2);
        when(clientService.getAll()).thenReturn(clients);

        mockMvc.perform(get("/clientes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].name", is("John Doe")))
                .andExpect(jsonPath("$[1].name", is("Jane Doe")));

        verify(clientService).getAll();
    }

    @Test
    @DisplayName("PUT /clientes/{id} - Should update client successfully")
    void shouldUpdateClientSuccessfully() throws Exception {
        ClientRequest updateRequest = ClientRequest.builder()
                .name("John Updated")
                .gender("Male")
                .age(31)
                .identification("1234567890")
                .address("456 New St")
                .phone("555-5678")
                .password("newpassword")
                .build();

        ClientResponse updatedResponse = ClientResponse.builder()
                .id(1L)
                .clientId("uuid-1234")
                .name("John Updated")
                .gender("Male")
                .age(31)
                .identification("1234567890")
                .address("456 New St")
                .phone("555-5678")
                .status(true)
                .build();

        when(clientService.update(eq(1L), any(ClientRequest.class))).thenReturn(updatedResponse);

        mockMvc.perform(put("/clientes/{id}", 1L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("John Updated")))
                .andExpect(jsonPath("$.age", is(31)))
                .andExpect(jsonPath("$.address", is("456 New St")));

        verify(clientService).update(eq(1L), any(ClientRequest.class));
    }

    @Test
    @DisplayName("DELETE /clientes/{id} - Should delete client successfully")
    void shouldDeleteClientSuccessfully() throws Exception {
        doNothing().when(clientService).delete(1L);

        mockMvc.perform(delete("/clientes/{id}", 1L))
                .andExpect(status().isNoContent());

        verify(clientService).delete(1L);
    }

    @Test
    @DisplayName("DELETE /clientes/{id} - Should return 404 when deleting non-existent client")
    void shouldReturnNotFoundWhenDeletingNonExistentClient() throws Exception {
        doThrow(new ResourceNotFoundException("Client", 99L)).when(clientService).delete(99L);

        mockMvc.perform(delete("/clientes/{id}", 99L))
                .andExpect(status().isNotFound());

        verify(clientService).delete(99L);
    }
}
