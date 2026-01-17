export interface Client {
  id: number;
  clientId: string;
  name: string;
  gender: string;
  age: number;
  identification: string;
  address: string;
  phone: string;
  status: boolean;
}

export interface ClientRequest {
  name: string;
  gender: string;
  age: number;
  identification: string;
  address?: string;
  phone?: string;
  password: string;
}
