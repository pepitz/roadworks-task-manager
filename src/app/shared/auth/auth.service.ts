import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

export type AuthUser = { id: number; email: string; name?: string } | null;

type AuthPayload = { accessToken: string; user: AuthUser };
type MaybeResponse = AuthPayload | { body: AuthPayload };

function toAuthPayload(res: MaybeResponse): AuthPayload {
  return ('body' in res ? res.body : res) as AuthPayload;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'rw_jwt';
  private readonly userSig = signal<AuthUser>(null);

  readonly user = computed(() => this.userSig());
  readonly isAuthenticated = computed(() => !!this.userSig());

  constructor(private http: HttpClient, private router: Router) {
    const storedUser = localStorage.getItem('rw_user');
    if (storedUser) this.userSig.set(JSON.parse(storedUser));
  }

  login(credentials: { email: string; password: string }): Observable<AuthPayload> {
    return this.http.post<MaybeResponse>('/login', credentials).pipe(map(toAuthPayload));
  }

  register(payload: { email: string; password: string; name?: string }): Observable<AuthPayload> {
    return this.http.post<MaybeResponse>('/register', payload).pipe(map(toAuthPayload));
  }

  setSession(token: string, user: AuthUser) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem('rw_user', JSON.stringify(user));
    this.userSig.set(user);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('rw_user');
    this.userSig.set(null);
    this.router.navigateByUrl('/login');
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}
