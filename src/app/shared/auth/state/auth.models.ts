export type AuthUser = { id: number; email: string; name?: string } | null;

export interface AuthStateModel {
  user: AuthUser;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}
