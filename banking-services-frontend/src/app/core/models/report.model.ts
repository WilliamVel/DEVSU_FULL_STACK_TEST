export interface Report {
  date: string;
  client: string;
  accountNumber: string;
  type: string;
  initialBalance: number;
  status: boolean;
  movement: number;
  availableBalance: number;
}

export interface ReportFilter {
  clientId: number;
  startDate: string;
  endDate: string;
}
