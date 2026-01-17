import { HttpInterceptorFn } from '@angular/common/http';
import { timeout, catchError, throwError } from 'rxjs';

const DEFAULT_TIMEOUT = 30000;

export const timeoutInterceptor: HttpInterceptorFn = (req, next) => {
  const timeoutValue = Number(req.headers.get('X-Request-Timeout')) || DEFAULT_TIMEOUT;

  return next(req).pipe(
    timeout(timeoutValue),
    catchError((error) => {
      if (error.name === 'TimeoutError') {
        return throwError(() => new Error('La solicitud ha excedido el tiempo de espera'));
      }
      return throwError(() => error);
    })
  );
};
