/**
 * Valida que las variables de entorno requeridas estén definidas
 * Útil para detectar errores de configuración en tiempo de ejecución
 */
export function validateEnvironment(env: Record<string, unknown>): void {
  const requiredKeys = ['apiUrl', 'production'];

  const missingKeys = requiredKeys.filter((key) => !(key in env));

  if (missingKeys.length > 0) {
    throw new Error(`Missing required environment variables: ${missingKeys.join(', ')}`);
  }

  if (typeof env['apiUrl'] !== 'string' || !env['apiUrl'].trim()) {
    throw new Error('Environment variable "apiUrl" must be a non-empty string');
  }
}
