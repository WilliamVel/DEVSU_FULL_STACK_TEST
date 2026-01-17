package devsu.dev.ms_banking_services.exception;

public class DailyLimitExceededException extends RuntimeException {

    public DailyLimitExceededException() {
        super("Cupo diario Excedido");
    }

    public DailyLimitExceededException(String message) {
        super(message);
    }
}
