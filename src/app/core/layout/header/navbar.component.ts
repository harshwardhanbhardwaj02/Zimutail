import { Component, inject, HostListener } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { ChangePasswordModalComponent } from '../../../shared/components/change-password-modal/change-password-modal.component';
import { EmailVerificationModalComponent } from '../../../shared/components/email-verification-modal/email-verification-modal.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

/**
 * NavbarComponent
 * ---------------
 * Displays the top navigation bar.
 * Handles: logo, nav links, login/profile buttons based on real auth state.
 * Supports: hamburger mobile menu toggle at ≤768px.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule, MatDialogModule],
  templateUrl: './navbar.html'
})
export class NavbarComponent {
  authService = inject(AuthService);
  profileService = inject(ProfileService);
  private router = inject(Router);


  get userEmail(): string {
    const user = this.authService.currentUser();
    return user?.primaryEmail || (user as any)?.email || '';
  }

  private dialog = inject(MatDialog);

  openVerificationModal(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.dialog.open(EmailVerificationModalComponent, {
      data: { email: this.userEmail },
      disableClose: true,
      panelClass: 'bg-transparent',
      hasBackdrop: true,
    });
  }

  openChangePasswordModal(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.dialog.open(ChangePasswordModalComponent, {
      disableClose: true,
      panelClass: 'bg-transparent',
      hasBackdrop: true,
    });
    this.closeUserDropdown();
    this.closeMobileMenu();
  }

  get isLoggedInOrProtectedPage(): boolean {
    if (this.authService.isLoggedIn()) {
      return true;
    }
    const url = this.router.url;
    return url.includes('dashboard') ||
      url.includes('manual-measurements') ||
      url.includes('body-measurements') ||
      url.includes('ai-video-measurements') ||
      url.includes('video-measurements') ||
      url.includes('profile-management');
  }

  /** Controls mobile hamburger menu open/close state */
  mobileMenuOpen = false;

  /** Controls user profile dropdown open/close state */
  userDropdownOpen = false;

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  toggleUserDropdown(): void {
    this.userDropdownOpen = !this.userDropdownOpen;
  }

  closeUserDropdown(): void {
    this.userDropdownOpen = false;
  }

  showLogoutModal = false;

  logout() {
    this.showLogoutModal = true;
    document.body.style.overflow = 'hidden';
    this.closeMobileMenu();
    this.closeUserDropdown();
  }

  confirmLogout() {
    this.showLogoutModal = false;
    document.body.style.overflow = '';
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  cancelLogout() {
    this.showLogoutModal = false;
    document.body.style.overflow = '';
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-menu')) {
      this.userDropdownOpen = false;
    }

    // Close mobile menu if clicked outside the navbar
    if (this.mobileMenuOpen && !target.closest('.navbar')) {
      this.mobileMenuOpen = false;
    }
  }

  /** Close mobile menu if user clicks outside or resizes above breakpoint */
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    const win = event.target as Window;
    if (win.innerWidth > 768) {
      this.mobileMenuOpen = false;
    }
  }
}