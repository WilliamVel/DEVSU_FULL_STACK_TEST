export type MovementType = 'CREDIT' | 'DEBIT';

export interface Movement {
  id: number;
  date: string;
  movementType: MovementType;
  amount: number;
  balance: number;
  accountNumber: string;
}

export interface MovementRequest {
  accountId: number;
  movementType: string;
  amount: number;
}
