package devsu.dev.ms_banking_services.mapper;

import devsu.dev.ms_banking_services.dto.request.AccountRequest;
import devsu.dev.ms_banking_services.dto.response.AccountResponse;
import devsu.dev.ms_banking_services.entity.Account;
import devsu.dev.ms_banking_services.entity.AccountType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface AccountMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "currentBalance", source = "initialBalance")
    @Mapping(target = "status", constant = "true")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "client", ignore = true)
    @Mapping(target = "movements", ignore = true)
    @Mapping(target = "type", source = "type", qualifiedByName = "stringToAccountType")
    Account toEntity(AccountRequest request);

    @Mapping(target = "type", source = "type", qualifiedByName = "accountTypeToString")
    @Mapping(target = "clientName", source = "client.name")
    @Mapping(target = "clientId", source = "client.id")
    AccountResponse toResponse(Account account);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "currentBalance", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "client", ignore = true)
    @Mapping(target = "movements", ignore = true)
    @Mapping(target = "type", source = "type", qualifiedByName = "stringToAccountType")
    void updateEntity(AccountRequest request, @MappingTarget Account account);

    @Named("stringToAccountType")
    default AccountType stringToAccountType(String type) {
        if (type == null) return null;
        return AccountType.valueOf(type.toUpperCase());
    }

    @Named("accountTypeToString")
    default String accountTypeToString(AccountType type) {
        if (type == null) return null;
        return type.name();
    }
}
