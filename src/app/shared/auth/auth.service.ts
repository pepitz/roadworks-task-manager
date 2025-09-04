import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { API_BASE } from '../../config/api';

export type AuthUser = { id: number; email: string; name?: string } | null;
type AuthPayload = { accessToken: string; user: AuthUser };
type MaybeResponse = AuthPayload | { body: AuthPayload };

function toAuthPayload(res: MaybeResponse): AuthPayload {
  return ('body' in res ? res.body : res) as AuthPayload;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'rw_jwt';
  private readonly userKey = 'rw_user';

  constructor(private http: HttpClient) {}

  login(credentials: { email: string; password: string }): Observable<AuthPayload> {
    return this.http.post<MaybeResponse>(`${API_BASE}/login`, credentials).pipe(map(toAuthPayload));
  }

  register(payload: { email: string; password: string; name?: string }): Observable<AuthPayload> {
    return this.http.post<MaybeResponse>(`${API_BASE}/register`, payload).pipe(map(toAuthPayload));
  }

  setSession(token: string, user: AuthUser) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  clearSession() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getStoredUser(): AuthUser {
    const raw = localStorage.getItem(this.userKey);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  }
}
