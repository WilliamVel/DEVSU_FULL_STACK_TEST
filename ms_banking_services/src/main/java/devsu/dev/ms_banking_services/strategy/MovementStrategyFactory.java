package devsu.dev.ms_banking_services.strategy;

import devsu.dev.ms_banking_services.entity.MovementType;
import devsu.dev.ms_banking_services.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 *
 * Factory for obtaining the appropriate MovementStrategy based on movement type.
 *
 */
@Component
public class MovementStrategyFactory {

    private final Map<String, MovementStrategy> strategies;

    public MovementStrategyFactory(Map<String, MovementStrategy> strategies) {
        this.strategies = strategies;
    }

    /**
     * Get the strategy for the given movement type.
     *
     * @param movementType the type of movement
     * @return the appropriate strategy
     * @throws BadRequestException if no strategy found for the type
     */
    public MovementStrategy getStrategy(MovementType movementType) {
        MovementStrategy strategy = strategies.get(movementType.name());
        if (strategy == null) {
            throw new BadRequestException("Unknown movement type: " + movementType);
        }
        return strategy;
    }
}
