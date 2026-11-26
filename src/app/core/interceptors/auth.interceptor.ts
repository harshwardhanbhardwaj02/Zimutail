import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { AppConfigService } from '../services/app-config.service';

/**
 * authInterceptor
 * ---------------
 * Intercepts HTTP requests to inject JWT Bearer header.
 * Intercepts HTTP responses to catch 401 token expiration errors and force logout.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const config = inject(AppConfigService);
  const router = inject(Router);
  const token = authService.getToken();

  let authReq = req;

  // Determine if this request is targeting our backend API
  const isBackendRequest = req.url.startsWith(config.apiBaseUrl) || req.url.startsWith('/') || !req.url.startsWith('http');

  // List of endpoints that should not receive the Bearer token.
  const publicEndpoints = [
    '/user/register',
    '/user/login',
    '/user/verify/email',
    '/user/resend/verify/email',
    '/user/forgot-password',
    '/user/reset-password',
    '/user/unlock',
    '/user/unlock/confirm'
  ];

  const isPublicEndpoint = publicEndpoints.some(endpoint => req.url.includes(endpoint));

  if (isBackendRequest) {
    if (token && !isPublicEndpoint) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        },
        withCredentials: true
      });
    } else {
      authReq = req.clone({
        withCredentials: true
      });
    }
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Do not force logout on oidc token exchange or shopperprofile queries
      const isExemptFromLogout = req.url.includes('/user/oidc/login') || req.url.includes('/shopperprofile');
      if (error.status === 401 && !isExemptFromLogout) {
        authService.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};