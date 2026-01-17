export type AccountType = 'SAVINGS' | 'CHECKING';

export interface Account {
  id: number;
  number: string;
  type: AccountType;
  initialBalance: number;
  currentBalance: number;
  status: boolean;
  clientId: number;
  clientName: string;
}

export interface AccountRequest {
  number: string;
  type: string;
  initialBalance: number;
  clientId: number;
}
