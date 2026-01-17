import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { Movement, MovementRequest } from '@core/models';
import { API_ENDPOINTS } from '@shared';

@Injectable({
  providedIn: 'root'
})
export class MovementService {
  private api = inject(ApiService);
  private endpoint = API_ENDPOINTS.MOVEMENTS;

  getAll(): Observable<Movement[]> {
    return this.api.get<Movement[]>(this.endpoint);
  }

  getById(id: number): Observable<Movement> {
    return this.api.get<Movement>(`${this.endpoint}/${id}`);
  }

  getByAccountId(accountId: number): Observable<Movement[]> {
    return this.api.get<Movement[]>(`${this.endpoint}/cuenta/${accountId}`);
  }

  create(movement: MovementRequest): Observable<Movement> {
    return this.api.post<Movement>(this.endpoint, movement);
  }
}
