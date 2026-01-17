package devsu.dev.ms_banking_services.mapper;

import devsu.dev.ms_banking_services.dto.request.MovementRequest;
import devsu.dev.ms_banking_services.dto.response.MovementResponse;
import devsu.dev.ms_banking_services.entity.Movement;
import devsu.dev.ms_banking_services.entity.MovementType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface MovementMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "date", ignore = true)
    @Mapping(target = "balance", ignore = true)
    @Mapping(target = "account", ignore = true)
    @Mapping(target = "movementType", source = "movementType", qualifiedByName = "stringToMovementType")
    Movement toEntity(MovementRequest request);

    @Mapping(target = "movementType", source = "movementType", qualifiedByName = "movementTypeToString")
    @Mapping(target = "accountNumber", source = "account.number")
    MovementResponse toResponse(Movement movement);

    @Named("stringToMovementType")
    default MovementType stringToMovementType(String type) {
        if (type == null) return null;
        return MovementType.valueOf(type.toUpperCase());
    }

    @Named("movementTypeToString")
    default String movementTypeToString(MovementType type) {
        if (type == null) return null;
        return type.name();
    }
}
