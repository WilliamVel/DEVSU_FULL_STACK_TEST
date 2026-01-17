import { Observable, ObservableInput, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';

/**
 * Operador RxJS para reintentar peticiones HTTP fallidas
 * @param maxRetries Número máximo de reintentos (default: 2)
 * @param delayMs Tiempo de espera entre reintentos en ms (default: 1000)
 */
export function retryWithDelay<T>(maxRetries = 2, delayMs = 1000) {
  return (source: Observable<T>) =>
    source.pipe(
      retry({
        count: maxRetries,
        delay: delayMs,
      })
    );
}

/**
 * Operador para manejar errores específicos y transformarlos
 */
export function catchErrorAndThrow<T>(errorHandler: (error: unknown) => Error) {
  return catchError<T, never>((error) => throwError(() => errorHandler(error)) as never);
}

/**
 * Operador para loggear errores sin interrumpir el flujo
 */
export function logError<T>(context?: string) {
  return catchError<T, ObservableInput<T>>((error) => {
    if (context) {
      console.error(`[${context}]`, error);
    } else {
      console.error(error);
    }
    return throwError(() => error);
  });
}
