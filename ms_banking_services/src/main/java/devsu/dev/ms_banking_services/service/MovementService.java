package devsu.dev.ms_banking_services.service;

import devsu.dev.ms_banking_services.dto.request.MovementRequest;
import devsu.dev.ms_banking_services.dto.response.MovementResponse;

import java.util.List;

public interface MovementService {

    MovementResponse create(MovementRequest request);

    MovementResponse getById(Long id);

    List<MovementResponse> getAll();
}
