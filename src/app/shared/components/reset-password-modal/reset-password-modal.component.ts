import { Component, Inject, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrorMessage } from '../../../core/utils/error.utils';

@Component({
  selector: 'app-reset-password-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule],
  template: `
    <div class="relative bg-white w-full max-w-[440px] p-5 sm:p-6 box-border rounded-[16px] shadow-2xl animate-slide-up">
      <!-- Top-Right Close Button -->
      <button type="button" class="absolute top-3.5 sm:top-4 right-3.5 sm:right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors cursor-pointer border-none bg-transparent" (click)="onClose()" aria-label="Close modal">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>

      <!-- Centered Header -->
      <div class="text-center mb-3 pt-1">
        <h3 class="font-sans text-xl font-bold text-gray-900 m-0">Reset Password</h3>
      </div>

      <div class="modal-body">
        <div class="flex justify-center mb-3">
          @if (isSuccess) {
            <div class="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
          } @else {
            <div class="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
          }
        </div>

        @if (isSuccess) {
          <div class="bg-green-50 border border-solid border-green-200 rounded-[12px] p-4 text-center animate-fade-in text-green-700 mt-2">
            <h4 class="m-0 mb-1.5 text-lg font-bold">Password reset successfully!</h4>
            <p class="m-0 text-sm opacity-90">Your password has been updated. You can now log in with your new password.</p>
          </div>
        } @else {
          <p class="text-gray-600 text-sm leading-relaxed mb-4 text-center m-0 max-w-[340px] mx-auto">
            Enter your registered email and click <strong>Get OTP</strong> to receive a password reset verification code.
          </p>

          @if (errorMessage) {
            <div class="bg-red-50 border border-solid border-red-200 text-red-600 p-2.5 rounded-[8px] mb-3 text-sm text-center animate-fade-in leading-[1.4]">
              {{ errorMessage }}
            </div>
          }

          @if (resendSuccessMessage) {
            <div class="bg-green-50 border border-solid border-green-200 text-green-700 p-2.5 rounded-[8px] mb-3 text-sm text-center animate-fade-in">
              {{ resendSuccessMessage }}
            </div>
          }

          <!-- Registered Email input + Get OTP button -->
          <div class="mt-3 text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="resetEmail">Registered email</label>
            <div class="flex gap-1.5 sm:gap-2">
              <input
                type="email"
                id="resetEmail"
                name="resetEmail"
                [(ngModel)]="targetEmail"
                placeholder="Enter registered email"
                class="min-w-0 flex-1 h-[42px] px-2.5 sm:px-3.5 border border-solid border-gray-300 rounded-[8px] text-xs sm:text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              />
              <button
                type="button"
                (click)="onGetOtp()"
                [disabled]="isRequestingOtp || !targetEmail || (otpSent && !canResendOtp)"
                class="shrink-0 bg-blue-600 text-white border-none h-[42px] px-2.5 sm:px-4 rounded-[8px] font-medium text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-colors hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
              >
                {{ isRequestingOtp ? 'Sending...' : (otpSent && !canResendOtp ? ('Wait (' + resendCountdown + 's)') : 'Get OTP') }}
              </button>
            </div>
          </div>

          <!-- OTP Verification Code Input -->
          <div class="mt-3 text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="resetOtp">Verification OTP</label>
            <input
              type="text"
              id="resetOtp"
              name="resetOtp"
              [(ngModel)]="otp"
              (input)="onOtpInput($event)"
              autocomplete="one-time-code"
              placeholder="Enter 6-digit OTP"
              class="w-full h-[42px] px-3.5 border border-solid border-gray-300 rounded-[8px] text-center tracking-[4px] font-semibold text-base focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              maxlength="6"
            />
          </div>

          <!-- New Password Field -->
          <div class="mt-3 relative text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="newPassword">New password</label>
            <div class="relative">
              <input
                [type]="showNewPassword ? 'text' : 'password'"
                id="newPassword"
                name="newPassword"
                [(ngModel)]="newPassword"
                autocomplete="new-password"
                placeholder="Enter new password"
                class="w-full h-[42px] px-3.5 pr-10 border border-solid border-gray-300 rounded-[8px] text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              />
              <button type="button" (click)="showNewPassword = !showNewPassword" class="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-gray-400 p-0 hover:text-gray-700" aria-label="Toggle password visibility">
                <svg *ngIf="!showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <svg *ngIf="showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              </button>
            </div>
          </div>

          <!-- Confirm Password Field -->
          <div class="mt-3 relative text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="confirmPassword">Confirm new password</label>
            <div class="relative">
              <input
                [type]="showConfirmPassword ? 'text' : 'password'"
                id="confirmPassword"
                name="confirmPassword"
                [(ngModel)]="confirmPassword"
                autocomplete="new-password"
                placeholder="Confirm new password"
                class="w-full h-[42px] px-3.5 pr-10 border border-solid border-gray-300 rounded-[8px] text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              />
              <button type="button" (click)="showConfirmPassword = !showConfirmPassword" class="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-gray-400 p-0 hover:text-gray-700" aria-label="Toggle password visibility">
                <svg *ngIf="!showConfirmPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <svg *ngIf="showConfirmPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              </button>
            </div>
          </div>
        }
      </div>

      <div class="mt-6">
        @if (!isSuccess) {
          <button type="button" class="w-full h-[42px] bg-blue-600 text-white border-none px-4 rounded-[8px] font-medium text-sm sm:text-base cursor-pointer hover:bg-blue-700 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm" (click)="onSubmitChangePassword()" [disabled]="isLoading || !otp">
            @if (isLoading) {
              <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            }
            {{ isLoading ? 'Updating...' : 'Update password' }}
          </button>
        } @else {
          <button type="button" class="w-full h-[42px] bg-blue-600 text-white border-none px-4 rounded-[8px] font-medium text-sm sm:text-base cursor-pointer hover:bg-blue-700 transition-colors duration-200 shadow-sm" (click)="onClose()">
            Done
          </button>
        }
      </div>
    </div>
  `
})
export class ResetPasswordModalComponent implements OnInit, OnDestroy {
  targetEmail = '';
  otp = '';
  newPassword = '';
  confirmPassword = '';
  errorMessage: string | null = null;
  resendSuccessMessage: string | null = null;
  isSuccess = false;
  isLoading = false;
  isRequestingOtp = false;
  otpSent = false;
  showNewPassword = false;
  showConfirmPassword = false;
  resendCountdown = 60;
  canResendOtp = true;
  private resendTimer: any = null;

  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<ResetPasswordModalComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: { email?: string }) {}

  ngOnInit(): void {
    this.initEmail();
  }

  ngOnDestroy(): void {
    this.stopResendTimer();
  }

  private initEmail(): void {
    if (this.data?.email && this.data.email.includes('@')) {
      this.targetEmail = this.data.email;
    } else {
      const u = this.authService.currentUser();
      this.targetEmail = u?.primaryEmail || (u as any)?.email || '';
    }
  }

  startResendTimer(): void {
    this.resendCountdown = 60;
    this.canResendOtp = false;
    this.stopResendTimer();
    this.resendTimer = setInterval(() => {
      if (this.resendCountdown > 0) {
        this.resendCountdown--;
      } else {
        this.canResendOtp = true;
        this.stopResendTimer();
      }
    }, 1000);
  }

  stopResendTimer(): void {
    if (this.resendTimer) {
      clearInterval(this.resendTimer);
      this.resendTimer = null;
    }
  }

  onGetOtp(): void {
    this.errorMessage = null;
    this.resendSuccessMessage = null;
    this.otp = '';

    if (!this.targetEmail || !this.targetEmail.trim() || !this.targetEmail.includes('@')) {
      this.errorMessage = 'Please enter a valid registered email address.';
      return;
    }

    const emailToSend = this.targetEmail.trim();
    this.isRequestingOtp = true;

    this.authService.forgotPassword(emailToSend).subscribe({
      next: () => {
        this.isRequestingOtp = false;
        this.otpSent = true;
        this.resendSuccessMessage = 'OTP code sent to your email!';
        this.startResendTimer();
        setTimeout(() => {
          this.resendSuccessMessage = null;
        }, 5000);
      },
      error: (err) => {
        this.isRequestingOtp = false;
        const backendMessage = extractErrorMessage(err, '');
        if (err.status === 404 || (backendMessage && backendMessage.toLowerCase().includes('not found'))) {
          this.errorMessage = 'Email is not registered.';
        } else {
          this.errorMessage = backendMessage || 'Failed to send OTP. Please check your email and try again.';
        }
      }
    });
  }

  onOtpInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let sanitized = input.value.replace(/[^0-9]/g, '');
    if (sanitized.length > 6) {
      sanitized = sanitized.substring(0, 6);
    }
    input.value = sanitized;
    this.otp = sanitized;
  }

  onSubmitChangePassword(): void {
    this.errorMessage = null;

    if (!this.targetEmail || !this.targetEmail.trim() || !this.targetEmail.includes('@')) {
      this.errorMessage = 'Please enter a valid registered email address.';
      return;
    }

    if (!this.otp || this.otp.trim().length === 0) {
      this.errorMessage = 'OTP is required. Please click "Get OTP" to receive a verification code.';
      return;
    }

    if (!this.newPassword || this.newPassword.trim().length === 0) {
      this.errorMessage = 'New password is required.';
      return;
    }

    if (this.newPassword.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters long.';
      return;
    }

    if (!this.confirmPassword || this.confirmPassword.trim().length === 0) {
      this.errorMessage = 'Please confirm your new password.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    const cleanOtp = this.otp.trim().replace(/\s/g, '');
    const cleanEmail = this.targetEmail.trim();

    this.isLoading = true;
    this.authService.resetPassword({
      email: cleanEmail,
      otp: cleanOtp,
      newPassword: this.newPassword,
      confirmNewPassword: this.confirmPassword
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.isSuccess = true;
      },
      error: (err) => {
        this.isLoading = false;
        const rawError = extractErrorMessage(err, '');
        const lowerError = rawError.toLowerCase();

        if (lowerError.includes('invalid otp')) {
          this.errorMessage = 'Invalid verification code. Please try again.';
        } else if (lowerError.includes('expired')) {
          this.errorMessage = 'Verification code has expired. Please click "Get OTP" to request a new one.';
        } else {
          this.errorMessage = rawError.replace(/Failed for \[.*?\]:\s*/i, '') || 'Failed to reset password. Please try again.';
        }
      }
    });
  }

  onClose(): void {
    this.stopResendTimer();
    this.dialogRef.close(this.isSuccess);
  }
}
