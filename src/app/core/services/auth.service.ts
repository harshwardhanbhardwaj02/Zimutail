import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AppConfigService } from './app-config.service';
import {
  UserProfileDTO,
  UserDTO,
  LoginDTO
} from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private config = inject(AppConfigService);
  private get apiUrl(): string {
    return this.config.apiBaseUrl;
  }

  public isLoggedIn = signal<boolean>(false);
  public currentUser = signal<UserProfileDTO | null>(null);
  public isEmailVerified = signal<boolean>(false);

  constructor() {
    this.checkToken();
  }

  private checkToken() {
    const token = localStorage.getItem('access_token');
    const storedUser = localStorage.getItem('current_user');
    const verified = localStorage.getItem('is_email_verified') === 'true';
    this.isEmailVerified.set(verified);
    if (token && storedUser) {
      try {
        this.isLoggedIn.set(true);
        this.currentUser.set(JSON.parse(storedUser));
      } catch (e) {
        this.logout();
      }
    } else {
      this.isLoggedIn.set(false);
      this.currentUser.set(null);
    }
  }

  markEmailAsVerified() {
    localStorage.setItem('is_email_verified', 'true');
    this.isEmailVerified.set(true);
  }

  register(payload: UserDTO): Observable<UserProfileDTO> {
    return this.http.post<UserProfileDTO>(`${this.apiUrl}/user/register`, payload);
  }

  login(credentials: LoginDTO): Observable<UserProfileDTO> {
    return this.http.post<UserProfileDTO>(`${this.apiUrl}/user/login`, credentials).pipe(
      tap(response => {
        const token = response?.access_token || (response as any)?.accessToken;
        if (token) {
          // Use backend verification status from 'status' field, defaulting to false
          const isVerified = response.status === 'ACTIVE'; 
          this.saveSession(token, response, isVerified);
        }
      })
    );
  }

  oidcLogin(exchangeCode: string): Observable<UserProfileDTO> {
    return this.http.post<UserProfileDTO>(`${this.apiUrl}/user/oidc/login`, { exchangeCode }, { withCredentials: true }).pipe(
      tap(response => {
        const token = response?.access_token || (response as any)?.accessToken;
        if (token) {
          const isVerified = response.status === 'ACTIVE';
          this.saveSession(token, response, isVerified);
        }
      })
    );
  }

  initiateGoogleLogin(): void {
    const redirectUri = `${window.location.origin}/oauth2/callback`;
    const targetUrl = `${this.apiUrl}/oauth2/authorization/google?redirect_uri=${encodeURIComponent(redirectUri)}`;
    window.location.href = targetUrl;
  }

  verifyEmail(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/verify/email`, { email, otp }, { responseType: 'text' });
  }

  resendVerification(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/resend/verify/email`, { email }, { responseType: 'text' });
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/forgot-password`, { email });
  }

  resetPassword(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/reset-password`, payload);
  }

  requestUnlock(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/unlock`, { email, usernameOrEmail: email });
  }

  confirmUnlock(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/unlock/confirm`, { email, otp });
  }

  changePassword(payload: { oldPassword: string; newPassword: string; confirmNewPassword: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/auth/password`, payload, { responseType: 'text' });
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('token_type');
    localStorage.removeItem('current_user');
    localStorage.removeItem('primary_profile_name');
    localStorage.removeItem('is_email_verified');
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.isEmailVerified.set(false);
  }

  saveSession(token: string, user: UserProfileDTO, isVerified: boolean = true) {
    localStorage.setItem('access_token', token);
    if (user.refresh_token) {
      localStorage.setItem('refresh_token', user.refresh_token);
    }
    if (user.token_type) {
      localStorage.setItem('token_type', user.token_type);
    }
    localStorage.setItem('current_user', JSON.stringify(user));
    this.isLoggedIn.set(true);
    this.currentUser.set(user);
    if (isVerified) {
      this.markEmailAsVerified();
    } else {
      localStorage.removeItem('is_email_verified');
      this.isEmailVerified.set(false);
    }
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  getTokenSubject(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const parts = token.split('.');
      if (parts.length < 2) return null;
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const parsed = JSON.parse(jsonPayload);
      return parsed.sub || null;
    } catch {
      return null;
    }
  }
}
