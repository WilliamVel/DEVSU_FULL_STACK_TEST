import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ErrorHandlerService } from '../services/error-handler.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorHandler = inject(ErrorHandlerService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const { message, type } = errorHandler.handleError(error);

      if (!error.url?.includes('api')) {
        console.error('HTTP Error:', {
          url: error.url,
          status: error.status,
          message,
          type,
        });
      }

      return throwError(() => ({
        message,
        type,
        status: error.status,
        originalError: error,
      }));
    })
  );
};
