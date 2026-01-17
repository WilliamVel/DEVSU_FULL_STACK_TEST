import { ACCOUNT_TYPES, MOVEMENT_TYPES } from './constants';

/**
 * Default locale for formatting
 */
const DEFAULT_LOCALE = 'es-ES';

/**
 * Formats a number as currency (USD)
 * @param amount - The amount to format
 * @param locale - The locale for formatting (default: es-ES)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number | null | undefined, locale: string = DEFAULT_LOCALE): string {
  if (amount == null) return '-';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

/**
 * Formats a date string or array to a localized date string
 * @param dateValue - Date as string, array [year, month, day, hour?, minute?, second?], or Date
 * @param options - Intl.DateTimeFormatOptions for customization
 * @returns Formatted date string
 */
export function formatDate(
  dateValue: string | number[] | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateValue) return '-';

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  };

  const formatOptions = options || defaultOptions;

  if (Array.isArray(dateValue)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = dateValue;
    const date = new Date(year, month - 1, day, hour, minute, second);
    return date.toLocaleDateString(DEFAULT_LOCALE, formatOptions);
  }

  if (dateValue instanceof Date) {
    return dateValue.toLocaleDateString(DEFAULT_LOCALE, formatOptions);
  }

  const date = new Date(dateValue);
  return date.toLocaleDateString(DEFAULT_LOCALE, formatOptions);
}

/**
 * Formats a date with time included
 * @param dateValue - Date value to format
 * @returns Formatted date string with time
 */
export function formatDateTime(dateValue: string | number[] | Date | null | undefined): string {
  return formatDate(dateValue, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Formats a Date object to YYYY-MM-DD for input fields
 * @param date - Date object to format
 * @returns Date string in YYYY-MM-DD format
 */
export function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Gets the label for an account type
 * @param type - Account type code (SAVINGS, CHECKING)
 * @returns Localized label
 */
export function getAccountTypeLabel(type: string | null | undefined): string {
  if (!type) return '-';

  const accountType = ACCOUNT_TYPES.find(t => t.value === type);
  if (accountType) return accountType.label;

  // Handle already translated values
  const translatedTypes: Record<string, string> = {
    'Ahorro': 'Ahorro',
    'Corriente': 'Corriente'
  };

  return translatedTypes[type] || type;
}

/**
 * Gets the label for a movement type
 * @param type - Movement type code (CREDIT, DEBIT)
 * @returns Localized label
 */
export function getMovementTypeLabel(type: string | null | undefined): string {
  if (!type) return '-';

  const movementType = MOVEMENT_TYPES.find(t => t.value === type);
  if (movementType) {
    // Return short label without description
    return type === 'CREDIT' ? 'Crédito' : 'Débito';
  }

  return type;
}

/**
 * Gets the CSS class for a movement type
 * @param type - Movement type code (CREDIT, DEBIT)
 * @returns CSS class name
 */
export function getMovementTypeClass(type: string): string {
  return type === 'CREDIT' ? 'type-credit' : 'type-debit';
}

/**
 * Gets the CSS class for amount display based on movement type
 * @param type - Movement type code (CREDIT, DEBIT)
 * @returns CSS class name
 */
export function getAmountClass(type: string): string {
  return type === 'CREDIT' ? 'amount-positive' : 'amount-negative';
}

/**
 * Formats amount with sign based on movement type
 * @param amount - The amount value
 * @param movementType - Movement type code (CREDIT, DEBIT)
 * @returns Formatted amount with sign
 */
export function formatAmountWithSign(amount: number, movementType: string): string {
  const prefix = movementType === 'CREDIT' ? '+' : '-';
  return `${prefix}${formatCurrency(Math.abs(amount))}`;
}

/**
 * Formats a boolean status to a localized string
 * @param status - Boolean status value
 * @returns 'Sí' or 'No'
 */
export function formatBoolean(status: boolean | null | undefined): string {
  if (status == null) return '-';
  return status ? 'Sí' : 'No';
}

/**
 * Formats status for display (Activo/Inactivo)
 * @param status - Boolean status value
 * @returns 'Activo' or 'Inactivo'
 */
export function formatStatus(status: boolean | null | undefined): string {
  if (status == null) return '-';
  return status ? 'Activo' : 'Inactivo';
}
