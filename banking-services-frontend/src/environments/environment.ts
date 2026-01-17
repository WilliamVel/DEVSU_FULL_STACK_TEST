import { validateEnvironment } from '@shared/utils/environment.validator';

export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080',
  apiTimeout: 30000,
  enableLogging: true,
};

validateEnvironment(environment);
