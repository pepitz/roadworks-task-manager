import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const isAbsolute = /^https?:\/\//i.test(req.url);
  const baseUrl = 'http://localhost:3000';
  const url = isAbsolute ? req.url : `${baseUrl}${req.url}`;

  let modified = req.clone({ url });

  const isAuthEndpoint = req.url.startsWith('/login') || req.url.startsWith('/register');
  if (!isAuthEndpoint) {
    const auth = inject(AuthService);
    const token = auth.getToken();
    if (token) {
      modified = modified.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }
  }

  return next(modified);
};
