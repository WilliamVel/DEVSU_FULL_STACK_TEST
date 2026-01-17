import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { Client, ClientRequest } from '@core/models';
import { API_ENDPOINTS } from '@shared';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private api = inject(ApiService);
  private endpoint = API_ENDPOINTS.CLIENTS;

  getAll(): Observable<Client[]> {
    return this.api.get<Client[]>(this.endpoint);
  }

  getById(id: number): Observable<Client> {
    return this.api.get<Client>(`${this.endpoint}/${id}`);
  }

  create(client: ClientRequest): Observable<Client> {
    return this.api.post<Client>(this.endpoint, client);
  }

  update(id: number, client: ClientRequest): Observable<Client> {
    return this.api.put<Client>(`${this.endpoint}/${id}`, client);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}
