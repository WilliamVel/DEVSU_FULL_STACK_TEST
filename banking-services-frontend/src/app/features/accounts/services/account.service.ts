import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { Account, AccountRequest } from '@core/models';
import { API_ENDPOINTS } from '@shared';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  private api = inject(ApiService);
  private endpoint = API_ENDPOINTS.ACCOUNTS;

  getAll(): Observable<Account[]> {
    return this.api.get<Account[]>(this.endpoint);
  }

  getById(id: number): Observable<Account> {
    return this.api.get<Account>(`${this.endpoint}/${id}`);
  }

  getByClientId(clientId: number): Observable<Account[]> {
    return this.api.get<Account[]>(`${this.endpoint}/cliente/${clientId}`);
  }

  create(account: AccountRequest): Observable<Account> {
    return this.api.post<Account>(this.endpoint, account);
  }

  update(id: number, account: AccountRequest): Observable<Account> {
    return this.api.put<Account>(`${this.endpoint}/${id}`, account);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}
