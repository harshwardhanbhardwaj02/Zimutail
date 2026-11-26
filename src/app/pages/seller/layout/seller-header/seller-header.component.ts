import { Component, Input, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SellerIconComponent } from '../../shared/seller-icon/seller-icon.component';
import { SellerNotificationService } from '../../services/seller-notification.service';

@Component({
  selector: 'app-seller-header',
  standalone: true,
  imports: [CommonModule, RouterModule, SellerIconComponent],
  templateUrl: './seller-header.html'
})
export class SellerHeaderComponent {
  private elementRef = inject(ElementRef);
  private router = inject(Router);
  readonly notificationService = inject(SellerNotificationService);

  @Input() sellerName = 'Sarah Johnson';
  @Input() sellerInitials = 'SJ';

  userMenuOpen = false;
  mobileMenuOpen = false;
  notificationMenuOpen = false;

  constructor() {
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd)
    ).subscribe(() => {
      this.mobileMenuOpen = false;
      this.userMenuOpen = false;
      this.notificationMenuOpen = false;
    });
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
    if (this.userMenuOpen) {
      this.notificationMenuOpen = false;
    }
  }

  toggleNotificationMenu(): void {
    this.notificationMenuOpen = !this.notificationMenuOpen;
    if (this.notificationMenuOpen) {
      this.userMenuOpen = false;
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  markAllNotificationsRead(): void {
    this.notificationService.markAllAsRead();
  }

  markNotificationRead(id: string): void {
    this.notificationService.markAsRead(id);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.userMenuOpen = false;
      this.notificationMenuOpen = false;
    }
  }
}

