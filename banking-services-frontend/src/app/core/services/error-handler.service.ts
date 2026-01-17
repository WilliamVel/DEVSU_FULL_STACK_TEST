import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

export interface ApiError {
  timestamp?: string;
  status: number;
  error?: string;
  message: string;
  path?: string;
  validationErrors?: Record<string, string>;
}

export enum ErrorType {
  CLIENT = 'CLIENT',
  SERVER = 'SERVER',
  NETWORK = 'NETWORK',
  VALIDATION = 'VALIDATION',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  TIMEOUT = 'TIMEOUT',
}

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlerService {
  private readonly errorMessages: Record<number, string> = {
    400: 'Solicitud inválida',
    401: 'No autorizado. Por favor, inicie sesión nuevamente',
    403: 'No tiene permisos para realizar esta acción',
    404: 'Recurso no encontrado',
    409: 'Conflicto: El recurso ya existe',
    422: 'Error de validación',
    500: 'Error interno del servidor',
    502: 'Error de comunicación con el servidor',
    503: 'Servicio no disponible temporalmente',
    504: 'Tiempo de espera agotado',
  };

  handleError(error: HttpErrorResponse): { message: string; type: ErrorType } {
    if (error.status === 0) {
      return {
        message: 'Error de conexión. Verifique su conexión a internet',
        type: ErrorType.NETWORK,
      };
    }

    if (error.error instanceof ErrorEvent) {
      return {
        message: `Error del cliente: ${error.error.message}`,
        type: ErrorType.CLIENT,
      };
    }

    const apiError = error.error as ApiError;

    if (apiError?.validationErrors && Object.keys(apiError.validationErrors).length > 0) {
      const messages = Object.values(apiError.validationErrors);
      return {
        message: messages.join(', '),
        type: ErrorType.VALIDATION,
      };
    }
    if (apiError?.message) {
      return {
        message: apiError.message,
        type: this.getErrorType(error.status),
      };
    }

    const message = this.errorMessages[error.status] || `Error del servidor: ${error.status}`;

    return {
      message,
      type: this.getErrorType(error.status),
    };
  }

  private getErrorType(status: number): ErrorType {
    switch (status) {
      case 401:
        return ErrorType.UNAUTHORIZED;
      case 403:
        return ErrorType.FORBIDDEN;
      case 404:
        return ErrorType.NOT_FOUND;
      case 422:
        return ErrorType.VALIDATION;
      case 504:
        return ErrorType.TIMEOUT;
      default:
        return status >= 500 ? ErrorType.SERVER : ErrorType.CLIENT;
    }
  }
}
