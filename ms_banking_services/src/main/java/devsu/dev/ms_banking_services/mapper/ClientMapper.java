package devsu.dev.ms_banking_services.mapper;

import devsu.dev.ms_banking_services.dto.request.ClientRequest;
import devsu.dev.ms_banking_services.dto.response.ClientResponse;
import devsu.dev.ms_banking_services.entity.Client;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ClientMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "clientId", ignore = true)
    @Mapping(target = "status", constant = "true")
    @Mapping(target = "accounts", ignore = true)
    Client toEntity(ClientRequest request);

    ClientResponse toResponse(Client client);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "clientId", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "accounts", ignore = true)
    void updateEntity(ClientRequest request, @MappingTarget Client client);
}
