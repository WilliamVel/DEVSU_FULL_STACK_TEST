import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface HttpOptions {
  params?: HttpParams;
  headers?: HttpHeaders;
  observe?: 'body' | 'events' | 'response';
  reportProgress?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl;
  private readonly defaultHeaders = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  constructor(private http: HttpClient) {}

  get<T>(endpoint: string, options?: HttpOptions): Observable<T> {
    const url = this.buildUrl(endpoint);
    const httpOptions = this.buildHttpOptions(options);
    return this.http.get<T>(url, { ...httpOptions, observe: 'body' });
  }

  post<T>(endpoint: string, body: unknown, options?: HttpOptions): Observable<T> {
    const url = this.buildUrl(endpoint);
    const httpOptions = this.buildHttpOptions(options);
    return this.http.post<T>(url, body, { ...httpOptions, observe: 'body' });
  }

  put<T>(endpoint: string, body: unknown, options?: HttpOptions): Observable<T> {
    const url = this.buildUrl(endpoint);
    const httpOptions = this.buildHttpOptions(options);
    return this.http.put<T>(url, body, { ...httpOptions, observe: 'body' });
  }

  patch<T>(endpoint: string, body: unknown, options?: HttpOptions): Observable<T> {
    const url = this.buildUrl(endpoint);
    const httpOptions = this.buildHttpOptions(options);
    return this.http.patch<T>(url, body, { ...httpOptions, observe: 'body' });
  }

  delete<T>(endpoint: string, options?: HttpOptions): Observable<T> {
    const url = this.buildUrl(endpoint);
    const httpOptions = this.buildHttpOptions(options);
    return this.http.delete<T>(url, { ...httpOptions, observe: 'body' });
  }

  private buildUrl(endpoint: string): string {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${this.baseUrl}${cleanEndpoint}`;
  }

  private buildHttpOptions(options?: HttpOptions): HttpOptions {
    return {
      ...options,
      headers: options?.headers ?? this.defaultHeaders,
    };
  }
}
