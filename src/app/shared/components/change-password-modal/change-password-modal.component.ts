import { Component, Inject, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../../core/services/auth.service';
import { ResetPasswordModalComponent } from '../reset-password-modal/reset-password-modal.component';
import { extractErrorMessage } from '../../../core/utils/error.utils';

@Component({
  selector: 'app-change-password-modal',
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
      <div class="text-center mb-4 pt-1">
        <h3 class="font-sans text-xl font-bold text-gray-900 m-0">Change Password</h3>
      </div>

      <div class="modal-body">
        @if (isSuccess) {
          <div class="bg-green-50 border border-solid border-green-200 rounded-[12px] p-4 text-center animate-fade-in text-green-700 mt-2">
            <svg class="mx-auto text-green-500 mb-2" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <p class="m-0 font-semibold text-[15px]">Password changed successfully!</p>
            <p class="m-0 mt-1 text-sm opacity-90">Your password has been updated successfully.</p>
          </div>
        } @else if (showForgotPasswordConfirmDialog) {
          <div class="text-center pt-1 animate-fade-in">
            <div class="flex justify-center mb-3">
              <div class="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
            </div>
            <h4 class="m-0 mb-2 font-bold text-lg text-gray-900">Forgot current password?</h4>
            <p class="m-0 text-sm text-gray-600 leading-relaxed max-w-[320px] mx-auto">
              Are you sure you want to proceed to reset your password via email OTP verification?
            </p>
            <div class="flex gap-3 mt-6">
              <button type="button" (click)="cancelForgotPasswordConfirm()" class="flex-1 h-[42px] border border-solid border-gray-300 rounded-[8px] font-medium text-sm bg-white text-gray-700 cursor-pointer hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button type="button" class="flex-1 h-[42px] border-none rounded-[8px] font-medium text-sm bg-blue-600 text-white cursor-pointer hover:bg-blue-700 transition-colors shadow-sm" (click)="confirmForgotPasswordProceed()">
                Continue
              </button>
            </div>
          </div>
        } @else {
          <p class="text-gray-600 text-sm leading-relaxed mb-4 text-center m-0">
            Please enter your current password and your new password below.
          </p>

          @if (errorMessage) {
            <div class="bg-red-50 border border-solid border-red-200 text-red-600 p-2.5 rounded-[8px] mb-4 text-sm text-center animate-fade-in leading-[1.4]">
              {{ errorMessage }}
            </div>
          }

          <!-- Current Password Field -->
          <div class="mt-3 relative text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="oldPassword">Current password</label>
            <div class="relative w-full">
              <input
                [type]="showOldPassword ? 'text' : 'password'"
                id="oldPassword"
                name="oldPassword"
                [(ngModel)]="oldPassword"
                autocomplete="current-password"
                placeholder="Enter current password"
                class="w-full h-[42px] px-3.5 pr-10 border border-solid border-gray-300 rounded-[8px] text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              />
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-gray-400 p-0 hover:text-gray-700 flex items-center justify-center" (click)="showOldPassword = !showOldPassword" aria-label="Toggle password visibility">
                <svg *ngIf="!showOldPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <svg *ngIf="showOldPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              </button>
            </div>
            <div class="mt-1.5 text-right">
              <a (click)="onForgotPasswordClick($event)" class="text-xs text-blue-600 font-medium cursor-pointer no-underline hover:underline">Forgot password?</a>
            </div>
          </div>

          <!-- New Password Field -->
          <div class="mt-3 relative text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="newPassword">New password</label>
            <div class="relative w-full">
              <input
                [type]="showNewPassword ? 'text' : 'password'"
                id="newPassword"
                name="newPassword"
                [(ngModel)]="newPassword"
                autocomplete="new-password"
                placeholder="Enter new password"
                class="w-full h-[42px] px-3.5 pr-10 border border-solid border-gray-300 rounded-[8px] text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              />
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-gray-400 p-0 hover:text-gray-700 flex items-center justify-center" (click)="showNewPassword = !showNewPassword" aria-label="Toggle password visibility">
                <svg *ngIf="!showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <svg *ngIf="showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              </button>
            </div>
          </div>

          <!-- Confirm New Password Field -->
          <div class="mt-3 relative text-left">
            <label class="block font-sans text-sm font-medium text-gray-700 mb-1.5" for="confirmPassword">Confirm new password</label>
            <div class="relative w-full">
              <input
                [type]="showConfirmPassword ? 'text' : 'password'"
                id="confirmPassword"
                name="confirmPassword"
                [(ngModel)]="confirmPassword"
                autocomplete="new-password"
                placeholder="Confirm new password"
                class="w-full h-[42px] px-3.5 pr-10 border border-solid border-gray-300 rounded-[8px] text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none box-border"
              />
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-gray-400 p-0 hover:text-gray-700 flex items-center justify-center" (click)="showConfirmPassword = !showConfirmPassword" aria-label="Toggle password visibility">
                <svg *ngIf="!showConfirmPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <svg *ngIf="showConfirmPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              </button>
            </div>
          </div>
        }
      </div>

      @if (!showForgotPasswordConfirmDialog) {
        <div class="mt-6">
          @if (!isSuccess) {
            <button type="button" class="w-full h-[42px] bg-blue-600 text-white border-none px-4 rounded-[8px] font-medium text-sm sm:text-base cursor-pointer hover:bg-blue-700 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm" (click)="onSubmitChangePassword()" [disabled]="isLoading">
              @if (isLoading) {
                <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              }
              {{ isLoading ? 'Updating...' : 'Change password' }}
            </button>
          } @else {
            <button type="button" class="w-full h-[42px] bg-blue-600 text-white border-none px-4 rounded-[8px] font-medium text-sm sm:text-base cursor-pointer hover:bg-blue-700 transition-colors duration-200 shadow-sm" (click)="onClose()">
              Done
            </button>
          }
        </div>
      }
    </div>
  `
})
export class ChangePasswordModalComponent implements OnDestroy {
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  errorMessage: string | null = null;
  successMessage: string | null = null;
  isSuccess = false;
  isLoading = false;
  showForgotPasswordConfirmDialog = false;

  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<ChangePasswordModalComponent>);
  private dialog = inject(MatDialog);

  constructor() {}

  get userEmail(): string {
    const user = this.authService.currentUser();
    return user?.primaryEmail || (user as any)?.email || '';
  }

  ngOnDestroy(): void {}

  private resetState(): void {
    this.oldPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.errorMessage = null;
    this.successMessage = null;
    this.isSuccess = false;
    this.isLoading = false;
    this.showForgotPasswordConfirmDialog = false;
    this.showOldPassword = false;
    this.showNewPassword = false;
    this.showConfirmPassword = false;
  }

  onForgotPasswordClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.errorMessage = null;
    this.showForgotPasswordConfirmDialog = true;
  }

  cancelForgotPasswordConfirm(): void {
    this.showForgotPasswordConfirmDialog = false;
  }

  confirmForgotPasswordProceed(): void {
    this.showForgotPasswordConfirmDialog = false;
    this.dialogRef.close(); // Close the current modal
    // Spawn the reset password modal via MatDialog
    this.dialog.open(ResetPasswordModalComponent, {
      data: { email: this.userEmail },
      disableClose: true,
      panelClass: 'bg-transparent',
      hasBackdrop: true,
    });
  }

  onSubmitChangePassword(): void {
    this.errorMessage = null;
    this.successMessage = null;

    if (!this.oldPassword || this.oldPassword.trim().length === 0) {
      this.errorMessage = 'Current password is required.';
      return;
    }

    if (!this.newPassword || this.newPassword.trim().length === 0) {
      this.errorMessage = 'New password is required.';
      return;
    }

    if (this.newPassword.length < 8) {
      this.errorMessage = 'New password must be at least 8 characters long.';
      return;
    }

    if (!this.confirmPassword || this.confirmPassword.trim().length === 0) {
      this.errorMessage = 'Please confirm your new password.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }

    if (this.oldPassword === this.newPassword) {
      this.errorMessage = 'New password must be different from current password.';
      return;
    }

    this.isLoading = true;
    this.authService.changePassword({
      oldPassword: this.oldPassword,
      newPassword: this.newPassword,
      confirmNewPassword: this.confirmPassword
    }).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.isSuccess = true;
      },
      error: (err) => {
        this.isLoading = false;
        const rawError = extractErrorMessage(err, '');
        const lowerError = rawError.toLowerCase();

        if (lowerError.includes('old') || lowerError.includes('current') || lowerError.includes('invalid password')) {
          this.errorMessage = 'Incorrect current password. Please try again.';
        } else if (lowerError.includes('match')) {
          this.errorMessage = 'Passwords do not match.';
        } else {
          this.errorMessage = rawError.replace(/Failed for \[.*?\]:\s*/i, '') || 'Failed to change password. Please verify your current password and try again.';
        }
      }
    });
  }

  onClose(): void {
    this.resetState();
    this.dialogRef.close(this.isSuccess);
  }
}
