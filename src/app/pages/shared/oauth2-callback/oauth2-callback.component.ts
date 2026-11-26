import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-oauth2-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 text-center animate-fade-in">
        @if (isLoading) {
          <div class="flex flex-col items-center justify-center py-6">
            <div class="w-14 h-14 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h3 class="font-sans font-bold text-xl text-slate-800 mb-2">Authenticating with Google</h3>
            <p class="font-sans text-sm text-slate-500">Please wait while we verify your account...</p>
          </div>
        } @else if (errorMessage) {
          <div class="flex flex-col items-center justify-center py-4">
            <div class="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h3 class="font-sans font-bold text-xl text-slate-800 mb-2">Sign-In Failed</h3>
            <p class="font-sans text-sm text-red-600 mb-6 bg-red-50 border border-red-200 rounded-lg p-3 w-full">
              {{ errorMessage }}
            </p>
            <button
              type="button"
              (click)="goToLogin()"
              class="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-sans font-semibold rounded-lg shadow-sm transition-all cursor-pointer">
              Return to Login
            </button>
          </div>
        }
      </div>
    </div>
  `
})
export class OAuth2CallbackComponent implements OnInit {
  isLoading = true;
  errorMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const code = this.route.snapshot.queryParamMap.get('code');
    const error = this.route.snapshot.queryParamMap.get('error');

    if (error) {
      this.isLoading = false;
      this.errorMessage = `Authentication error: ${error}`;
      return;
    }

    if (!code) {
      if (this.authService.isLoggedIn()) {
        this.router.navigate(['/dashboard'], { replaceUrl: true });
        return;
      }
      this.isLoading = false;
      this.errorMessage = 'No authorization exchange code received from provider.';
      return;
    }

    this.authService.oidcLogin(code).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard'], { replaceUrl: true });
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Google OAuth exchange error:', err);
        let msg = 'Failed to complete Google sign-in. Please try again.';
        if (err.error?.detail) {
          msg = err.error.detail;
        } else if (err.error?.message) {
          msg = err.error.message;
        } else if (typeof err.error === 'string') {
          try {
            const parsed = JSON.parse(err.error);
            if (parsed.detail) msg = parsed.detail;
            else if (parsed.message) msg = parsed.message;
          } catch {
            msg = err.error;
          }
        }
        this.errorMessage = msg;
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
