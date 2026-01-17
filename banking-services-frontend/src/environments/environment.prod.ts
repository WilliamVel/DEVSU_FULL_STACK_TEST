import { validateEnvironment } from '@shared/utils/environment.validator';

export const environment = {
  production: true,
  apiUrl: '/api',
  apiTimeout: 30000,
  enableLogging: false,
};

validateEnvironment(environment);
