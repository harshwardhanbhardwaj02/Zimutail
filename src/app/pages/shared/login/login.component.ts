import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { EmailVerificationModalComponent } from '../../../shared/components/email-verification-modal/email-verification-modal.component';
import { ResetPasswordModalComponent } from '../../../shared/components/reset-password-modal/reset-password-modal.component';
import { UnlockAccountModalComponent } from '../../../shared/components/unlock-account-modal/unlock-account-modal.component';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PasswordInputComponent } from '../../../shared/components/password-input/password-input';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, AuthLayoutComponent, MatDialogModule, PasswordInputComponent],
  templateUrl: './login.html'
})
export class LoginComponent implements OnInit, AfterViewInit {
  loginForm!: FormGroup;
  isSubmitted = false;
  loginError: string | null = null;
  isLoading = false;

  showForgotPasswordOtpModal = false;
  
  



  resetPasswordEmail: string = '';

  // Account-locked (423) handling
  isAccountLocked = false;
  isAccountUnverified = false;
  isResendingUnlock = false;
  unlockEmailSent = false;
  unlockResendError: string | null = null;

  // Toast notification for successful unlock
  showUnlockToast = false;
  unlockToastMessage = 'Your account has been successfully unlocked. You can now log in.';
  private toastTimer: any = null;

  get isAccountLockedState(): boolean {
    return this.isAccountLocked || (!!this.loginError && this.loginError.toLowerCase().includes('locked'));
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      usernameOrEmail: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      const card = document.getElementById('authFormCard');
      if (card) {
        const block = window.innerWidth < 1280 ? 'start' : 'center';
        card.scrollIntoView({ behavior: 'smooth', block });
      }
    }, 50);
  }

  loginWithGoogle(): void {
    this.authService.initiateGoogleLogin();
  }

  // Handle Login submission
  onLoginSubmit(): void {
    this.isSubmitted = true;
    this.loginError = null;
    this.isAccountLocked = false;
    this.isAccountUnverified = false;
    this.unlockEmailSent = false;
    this.unlockResendError = null;

    if (this.loginForm.valid) {
      this.isLoading = true;
      const { usernameOrEmail, password } = this.loginForm.value;

      this.authService.login({ usernameOrEmail, password }).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Login Error:', err);

          let backendMessage: string | null = null;
          if (typeof err.error === 'string') {
            const trimmed = err.error.trim();
            if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
              try {
                const parsed = JSON.parse(trimmed);
                backendMessage = parsed.detail || parsed.message || (parsed.error && parsed.error.toLowerCase() !== 'bad request' ? parsed.error : null);
              } catch {
                backendMessage = trimmed;
              }
            } else {
              backendMessage = trimmed;
            }
          } else if (err.error?.detail) {
            backendMessage = err.error.detail;
          } else if (err.error?.message) {
            backendMessage = err.error.message;
          }

          if (err.status === 423) {
            // Account locked - do NOT fall back to "Invalid username/password".
            this.loginError = backendMessage || 'Account is locked. Please unlock your account.';
            this.isAccountLocked = true;
          } else if (err.status === 403) {
            this.loginError = backendMessage || 'Please verify your email before logging in.';
            this.isAccountUnverified = true;
          } else {
            this.loginError = backendMessage || 'Invalid username or password. (Account will lock after 5 failed attempts)';
          }
        }
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  onResendUnlockClick(): void {
    this.unlockResendError = null;
    const usernameOrEmail = this.loginForm.get('usernameOrEmail')?.value;

    if (!usernameOrEmail) {
      this.unlockResendError = 'Please enter your username or email above first.';
      return;
    }

    this.isResendingUnlock = true;
    this.authService.requestUnlock(usernameOrEmail).subscribe({
      next: () => {
        this.isResendingUnlock = false;
        this.unlockEmailSent = true;
      },
      error: (err) => {
        this.isResendingUnlock = false;
        const backendMessage = err.error?.detail || err.error?.message || (typeof err.error === 'string' ? err.error : null);
        this.unlockResendError = backendMessage || 'Failed to send unlock email. Please try again.';
      }
    });
  }

  onEmailVerified(): void {
    this.loginError = null;
    this.isAccountUnverified = false;
    this.showUnlockToast = true;
    this.unlockToastMessage = 'Email verified successfully! You can now log in.';

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.showUnlockToast = false;
    }, 5000);
  }

  onProceedToVerifyEmailClick(event: Event): void {
    event.preventDefault();
    this.openVerificationModal(this.loginForm.get('usernameOrEmail')?.value);
  }

  onVerifyEmailClick(event: Event): void {
    event.preventDefault();
    this.openVerificationModal(this.loginForm.get('usernameOrEmail')?.value);
  }

  private openVerificationModal(email: string): void {
    const dialogRef = this.dialog.open(EmailVerificationModalComponent, {
      data: { email },
      disableClose: true,
      panelClass: 'bg-transparent',
      hasBackdrop: true,
    });

    dialogRef.afterClosed().subscribe(verified => {
      if (verified) {
        this.onEmailVerified();
      }
    });
  }

  onForgotPasswordClick(event: Event): void {
    event.preventDefault();
    // Auto-fill email if they already typed it
    const typedEmail = this.loginForm.get('usernameOrEmail')?.value;
    if (typedEmail && typedEmail.includes('@')) {
      this.resetPasswordEmail = typedEmail;
    } else {
      this.resetPasswordEmail = '';
    }
    this.dialog.open(ResetPasswordModalComponent, {
      data: { email: this.resetPasswordEmail },
      disableClose: true,
      panelClass: 'bg-transparent',
      hasBackdrop: true,
    });
  }

  onUnlockAccountClick(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    const dialogRef = this.dialog.open(UnlockAccountModalComponent, {
      data: { email: this.loginForm.get('usernameOrEmail')?.value },
      disableClose: true,
      panelClass: 'bg-transparent',
      hasBackdrop: true,
    });

    dialogRef.afterClosed().subscribe((unlocked: boolean) => {
      if (unlocked) {
        this.onAccountUnlocked();
      }
    });
  }

  onAccountUnlocked(): void {
    this.isAccountLocked = false;
    this.loginError = null;
    this.showUnlockToast = true;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.showUnlockToast = false;
    }, 5000);
  }
}
