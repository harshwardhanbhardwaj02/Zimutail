import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrorMessage } from '../../../core/utils/error.utils';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './verify-email.html',
  
})
export class VerifyEmailComponent implements OnInit {
  status: 'loading' | 'success' | 'error' = 'loading';
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];

      if (!token) {
        this.status = 'error';
        this.errorMessage = 'Verification link is invalid or missing.';
        return;
      }

      this.authService.verifyEmail(token, '').subscribe({
        next: () => {
          this.status = 'success';
        },
        error: (err) => {
          this.status = 'error';
          console.error('Verify Email Error:', err);
          const backendMessage = extractErrorMessage(err, '');

          if (err.status === 400) {
            this.errorMessage = backendMessage || 'This verification link has expired or is invalid.';
          } else if (err.status === 404) {
            this.errorMessage = backendMessage || 'This verification link is invalid or the user could not be found.';
          } else if (err.status === 403) {
            this.errorMessage = backendMessage || 'Access forbidden: You might already be verified, or the link is invalid.';
          } else {
            this.errorMessage = backendMessage || 'An error occurred while verifying your email. Please try again.';
          }
        }
      });
    });
  }
}
