export const API_ENDPOINTS = {
  CLIENTS: '/clientes',
  ACCOUNTS: '/cuentas',
  MOVEMENTS: '/movimientos',
  REPORTS: '/reportes',
} as const;

export const ACCOUNT_TYPES = [
  { value: 'SAVINGS', label: 'Ahorro' },
  { value: 'CHECKING', label: 'Corriente' },
] as const;

export const MOVEMENT_TYPES = [
  { value: 'CREDIT', label: 'Crédito (Depósito)' },
  { value: 'DEBIT', label: 'Débito (Retiro)' },
] as const;

export const GENDERS = [
  { value: 'Male', label: 'Masculino' },
  { value: 'Female', label: 'Femenino' },
  { value: 'Other', label: 'Otro' },
] as const;
