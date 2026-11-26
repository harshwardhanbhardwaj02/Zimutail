import { Component, Inject, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrorMessage } from '../../../core/utils/error.utils';

@Component({
  selector: 'app-unlock-account-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule],
  templateUrl: './unlock-account-modal.component.html'
})
export class UnlockAccountModalComponent implements OnInit, OnDestroy {
  targetEmail = '';
  otp = '';
  errorMessage: string | null = null;
  resendSuccessMessage: string | null = null;
  isSuccess = false;
  isLoading = false;
  isRequestingOtp = false;
  otpSent = false;
  resendCountdown = 60;
  canResendOtp = true;
  private resendTimer: any = null;

  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<UnlockAccountModalComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: { email?: string }) {}

  ngOnInit(): void {
    this.initEmail();
  }

  ngOnDestroy(): void {
    this.stopResendTimer();
  }

  private initEmail(): void {
    if (this.data?.email && this.data.email.trim()) {
      this.targetEmail = this.data.email.trim();
    } else {
      const u = this.authService.currentUser();
      this.targetEmail = u?.primaryEmail || (u as any)?.email || u?.userName || (u as any)?.username || '';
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

    if (!this.targetEmail || !this.targetEmail.trim()) {
      this.errorMessage = 'Please enter a valid username or registered email address.';
      return;
    }

    const emailToSend = this.targetEmail.trim();
    this.isRequestingOtp = true;

    this.authService.requestUnlock(emailToSend).subscribe({
      next: () => {
        this.isRequestingOtp = false;
        this.otpSent = true;
        this.resendSuccessMessage = 'Unlock OTP code sent to your email!';
        this.startResendTimer();
        setTimeout(() => {
          this.resendSuccessMessage = null;
        }, 5000);
      },
      error: (err) => {
        this.isRequestingOtp = false;
        const backendMessage = extractErrorMessage(err, '');
        this.errorMessage = backendMessage || 'Failed to send unlock OTP. Please check your username or email and try again.';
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

  onSubmitUnlock(): void {
    this.errorMessage = null;

    if (!this.targetEmail || !this.targetEmail.trim()) {
      this.errorMessage = 'Please enter a valid username or registered email address.';
      return;
    }

    if (!this.otp || this.otp.trim().length === 0) {
      this.errorMessage = 'OTP is required. Please click "Get OTP" to receive a verification code.';
      return;
    }

    const cleanOtp = this.otp.trim().replace(/\s/g, '');
    const cleanEmail = this.targetEmail.trim();

    this.isLoading = true;
    this.authService.confirmUnlock(cleanEmail, cleanOtp).subscribe({
      next: () => {
        this.isLoading = false;
        this.isSuccess = true;
        // Optionally auto-close after a few seconds or let the user click Done
      },
      error: (err) => {
        this.isLoading = false;
        const rawError = extractErrorMessage(err, '');
        const lowerError = rawError.toLowerCase();

        if (lowerError.includes('invalid otp')) {
          this.errorMessage = 'Invalid verification OTP. Please make sure you entered it correctly.';
        } else if (lowerError.includes('expired')) {
          this.errorMessage = 'Verification OTP has expired. Please click "Get OTP" to request a new code.';
        } else if (err.status === 403) {
          this.errorMessage = rawError || 'Account was locked by an administrator and cannot be unlocked via OTP.';
        } else if (err.status === 400 && lowerError.includes('not locked')) {
          this.errorMessage = 'Account is not locked.';
        } else {
          this.errorMessage = rawError || 'Failed to unlock account. Please check the OTP and try again.';
        }
      }
    });
  }

  onClose(): void {
    this.stopResendTimer();
    this.dialogRef.close(this.isSuccess);
  }
}
