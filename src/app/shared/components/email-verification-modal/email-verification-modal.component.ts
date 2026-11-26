import { Component, Inject, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrorMessage } from '../../../core/utils/error.utils';

@Component({
  selector: 'app-email-verification-modal',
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
        <h3 class="font-sans text-xl font-bold text-gray-900 m-0">Email Verification</h3>
      </div>

      <div class="modal-body">
        <div class="flex justify-center mb-3">
          @if (isSuccess) {
            <div class="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3"/>
              </svg>
            </div>
          } @else {
            <div class="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 8L10.8906 13.2604C11.5624 13.7083 12.4376 13.7083 13.1094 13.2604L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z"/>
              </svg>
            </div>
          }
        </div>

        @if (isSuccess) {
          <div class="alert-success animate-fade-in bg-green-50 border border-green-200 text-green-700 p-4 rounded-[12px] text-center mt-3">
            <h4 class="m-0 mb-1.5 text-lg font-bold">Email verified!</h4>
            <p class="m-0 text-sm opacity-90">Your account is now verified. Redirecting you shortly...</p>
          </div>
        } @else {
          @if (otpSent) {
            <p class="text-sm text-gray-600 text-center leading-relaxed mb-4 max-w-[340px] mx-auto">
              A 6-digit verification code has been sent to your email. Enter it below to verify your account.
            </p>
          } @else {
            <p class="text-sm text-gray-600 text-center leading-relaxed mb-4 max-w-[340px] mx-auto">
              Enter your registered email and click <strong>Get OTP</strong>. Then enter the OTP to verify your account.
            </p>
          }

          @if (emailError) {
            <div class="alert-error animate-fade-in bg-red-50 border border-red-200 text-red-600 py-2 px-3 rounded-[8px] text-sm mb-3 text-center">
              {{ emailError }}
            </div>
          }

          @if (codeError) {
            <div class="alert-error animate-fade-in bg-red-50 border border-red-200 text-red-600 py-2 px-3 rounded-[8px] text-sm mb-3 text-center">
              {{ codeError }}
            </div>
          }
          
          @if (resendSuccessMessage) {
            <div class="alert-success animate-fade-in bg-green-50 border border-green-200 text-green-700 py-2 px-3 rounded-[8px] text-sm mb-3 text-center">
              {{ resendSuccessMessage }}
            </div>
          }

          <div class="mt-3 text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="emailInput">Email</label>
            <div class="flex gap-1.5 sm:gap-2">
              <input
                type="email"
                id="emailInput"
                [(ngModel)]="inputEmail"
                placeholder="Enter registered email"
                class="min-w-0 flex-1 h-[42px] px-2.5 sm:px-3.5 border border-gray-300 rounded-[8px] text-xs sm:text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-colors box-border"
              />
              <button
                type="button"
                class="shrink-0 bg-blue-600 text-white border-none h-[42px] px-2.5 sm:px-4 rounded-[8px] font-medium text-xs sm:text-sm cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors shadow-sm"
                (click)="onGetOtp()"
                [disabled]="isRequestingOtp || !inputEmail || (otpSent && !canResend)"
              >
                {{ isRequestingOtp ? 'Sending...' : (otpSent && !canResend ? ('Wait (' + countdown + 's)') : (otpSent ? 'Resend OTP' : 'Get OTP')) }}
              </button>
            </div>
          </div>

          <div class="mt-4 text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="otpInput">Verification OTP</label>
            <input
              type="text"
              id="otpInput"
              [(ngModel)]="otpCode"
              (input)="onOtpInput($event)"
              placeholder="Enter 6-digit OTP"
              class="w-full h-[42px] px-3.5 box-border border border-gray-300 rounded-[8px] text-center tracking-[4px] text-base font-semibold focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-colors"
              maxlength="6"
            />
          </div>
        }
      </div>

      @if (!isSuccess) {
        <div class="mt-6">
          <button type="button" class="w-full h-[42px] bg-blue-600 text-white border-none px-4 rounded-[8px] font-medium text-sm sm:text-base cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors shadow-sm" (click)="onSubmitVerify()" [disabled]="!otpCode || isVerifying">
            {{ isVerifying ? 'Verifying...' : 'Verify email' }}
          </button>
        </div>
      }
    </div>
  `
})
export class EmailVerificationModalComponent implements OnInit, OnDestroy {
  inputEmail: string = '';
  otpCode: string = '';
  countdown: number = 60;
  canResend: boolean = false;
  otpSent: boolean = false;
  isRequestingOtp: boolean = false;
  isVerifying: boolean = false;
  isSuccess: boolean = false;
  emailError: string | null = null;
  codeError: string | null = null;
  resendSuccessMessage: string | null = null;
  private timer: any = null;

  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<EmailVerificationModalComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: { email?: string }) {}

  ngOnInit(): void {
    this.initEmail();
    this.resetState();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  private initEmail(): void {
    const emailToUse = this.data?.email || '';
    if (emailToUse && emailToUse.includes('@')) {
      this.inputEmail = emailToUse;
    } else {
      const u = this.authService.currentUser();
      const sessionEmail = sessionStorage.getItem('registered_email_for_verification');
      this.inputEmail = sessionEmail || u?.primaryEmail || (u as any)?.email || '';
    }
  }

  private resetState(): void {
    this.emailError = null;
    this.codeError = null;
    this.resendSuccessMessage = null;
    this.isSuccess = false;
    this.otpCode = '';
    this.isRequestingOtp = false;
    this.isVerifying = false;
    this.stopTimer();

    const sessionEmail = sessionStorage.getItem('registered_email_for_verification');
    if (sessionEmail && sessionEmail === this.inputEmail) {
      // The backend automatically sends an OTP on successful registration.
      this.otpSent = true;
      this.startCountdown();
      if (!this.canResend) {
        this.resendSuccessMessage = 'OTP has been sent to your email!';
      }
    } else {
      this.otpSent = false;
      this.canResend = false;
    }
  }

  onOtpInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let sanitized = input.value.replace(/[^0-9]/g, '');
    if (sanitized.length > 6) {
      sanitized = sanitized.substring(0, 6);
    }
    input.value = sanitized;
    this.otpCode = sanitized;
  }

  startCountdown(forceReset: boolean = false): void {
    const now = Date.now();
    let sentTime = parseInt(sessionStorage.getItem('otp_sent_timestamp') || '0', 10);
    
    if (forceReset || !sentTime) {
      sentTime = now;
      sessionStorage.setItem('otp_sent_timestamp', sentTime.toString());
    }

    const elapsed = Math.floor((now - sentTime) / 1000);
    this.countdown = Math.max(0, 60 - elapsed);
    this.canResend = this.countdown === 0;

    this.stopTimer();
    
    if (this.countdown > 0) {
      this.timer = setInterval(() => {
        if (this.countdown > 0) {
          this.countdown--;
        } else {
          this.canResend = true;
          this.resendSuccessMessage = null; // Clear message when countdown finishes and "Resend OTP" appears
          this.stopTimer();
        }
      }, 1000);
    } else {
      this.resendSuccessMessage = null;
    }
  }

  stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  onGetOtp(): void {
    this.emailError = null;
    this.codeError = null;
    this.resendSuccessMessage = null;
    this.otpCode = '';

    if (!this.inputEmail || !this.inputEmail.trim() || !this.inputEmail.includes('@')) {
      this.emailError = 'Please enter a valid registered email address.';
      return;
    }

    const targetEmail = this.inputEmail.trim();
    this.isRequestingOtp = true;

    this.authService.resendVerification(targetEmail).subscribe({
      next: () => {
        this.isRequestingOtp = false;
        this.otpSent = true;
        this.resendSuccessMessage = 'OTP has been sent to your email!';
        this.startCountdown(true);
      },
      error: (err) => {
        this.isRequestingOtp = false;
        const backendMessage = extractErrorMessage(err, '');

        if (err.status === 404) {
          this.emailError = backendMessage || 'User not found. Please enter the email used during registration.';
        } else if (err.status === 400) {
          this.emailError = backendMessage || 'This verification link has expired or is invalid.';
        } else if (err.status === 403) {
          this.emailError = backendMessage || 'Access forbidden: You might already be verified, or the link is invalid.';
        } else if (err.status === 409) {
          this.emailError = backendMessage || 'Email is already verified.';
        } else {
          this.emailError = backendMessage || 'An error occurred while sending OTP. Please try again.';
        }
      }
    });
  }

  onSubmitVerify(): void {
    this.emailError = null;
    this.codeError = null;

    if (!this.inputEmail || !this.inputEmail.trim() || !this.inputEmail.includes('@')) {
      this.emailError = 'Please enter a valid registered email address.';
      return;
    }

    if (!this.otpCode || this.otpCode.trim().length === 0) {
      this.codeError = 'Please enter the 6-digit OTP code.';
      return;
    }

    const targetEmail = this.inputEmail.trim();
    const otp = this.otpCode.trim();

    this.isVerifying = true;
    this.authService.verifyEmail(targetEmail, otp).subscribe({
      next: () => {
        this.isVerifying = false;
        this.isSuccess = true;
        this.authService.markEmailAsVerified();
        sessionStorage.removeItem('registered_email_for_verification');

        setTimeout(() => {
          this.dialogRef.close(true); // Return true on successful verification
        }, 2000);
      },
      error: (err) => {
        this.isVerifying = false;
        const rawError = extractErrorMessage(err, '');
        const lowerError = rawError.toLowerCase();

        if (lowerError.includes('email') || err.status === 404) {
          this.emailError = rawError || 'Email not found. Please enter the email used during registration.';
        } else {
          this.codeError = rawError || 'The OTP entered is incorrect or expired. Please try again.';
        }
      }
    });
  }

  onClose(): void {
    this.stopTimer();
    this.isSuccess = false;
    this.dialogRef.close(false); // Return false on cancel
  }
}
