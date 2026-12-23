import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { EmailVerificationModalComponent } from '../../../shared/components/email-verification-modal/email-verification-modal.component';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { PasswordInputComponent } from '../../../shared/components/password-input/password-input';
import { extractErrorMessage } from '../../../core/utils/error.utils';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, AuthLayoutComponent, MatDialogModule, PasswordInputComponent],
  templateUrl: './signup.html'
})
export class SignupComponent implements OnInit, OnDestroy, AfterViewInit {
  signupForm!: FormGroup;
  isSubmitted = false;
  isLoading = false;
  signupError: string | null = null;
  registrationSuccess = false;
  private formChangesSub!: Subscription;

  // View state: 'form' | 'otp' | 'success'
  viewState: 'form' | 'otp' | 'success' = 'form';
  registeredEmail = '';
  verificationSuccess = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private dialog: MatDialog,
    private overlay: Overlay
  ) { }

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[a-zA-Z]+$')]],
      lastName: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[a-zA-Z]+$')]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.pattern('^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&+=])(?=\\S+$).{8,18}$')
      ]],
      confirmPassword: ['', [Validators.required]],
      agreeTerms: [false, [Validators.requiredTrue]]
    }, {
      validators: this.passwordMatchValidator
    });

    const savedData = localStorage.getItem('signup_form_data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        this.signupForm.patchValue(parsed);
      } catch (e) {
        // ignore parse error
      }
    }

    this.formChangesSub = this.signupForm.valueChanges.subscribe(val => {
      localStorage.setItem('signup_form_data', JSON.stringify(val));
    });


    // Check query parameters to handle transition from Login recovery loop
    this.route.queryParams.subscribe(params => {
      const email = params['email'];
      const step = params['step'];
      if (email && step === 'otp') {
        this.registeredEmail = email;
        this.viewState = 'success';
      }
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

  signUpWithGoogle(): void {
    this.authService.initiateGoogleLogin();
  }

  allowOnlyLetters(event: KeyboardEvent): void {
    if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'].includes(event.key)) {
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      return;
    }
    if (!/^[a-zA-Z]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  onNameInput(controlName: 'firstName' | 'lastName', event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/[^a-zA-Z]/g, '');
    if (input.value !== sanitized) {
      input.value = sanitized;
      this.signupForm.get(controlName)?.setValue(sanitized);
    }
  }

  private passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const pass = group.get('password')?.value;
    const confirmPass = group.get('confirmPassword')?.value;
    return pass === confirmPass ? null : { passwordMismatch: true };
  }

  onSignupSubmit(): void {
    this.isSubmitted = true;
    this.signupError = null;

    if (this.signupForm.valid) {
      this.isLoading = true;
      const { firstName, lastName, email, password } = this.signupForm.value;

      const trimmedFirstName = firstName.trim();
      const trimmedLastName = lastName.trim();
      const namePrefix = `${trimmedFirstName}${trimmedLastName}`.replace(/\s+/g, '').toLowerCase() || 'user';
      const numericSuffix = Math.floor(1000 + Math.random() * 9000);
      const username = `${namePrefix}${numericSuffix}`;

      const payload = {
        username,
        email,
        password,
        firstName: trimmedFirstName,
        lastName: trimmedLastName,
        role: 'customer'
      };

      this.authService.register(payload).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          this.registeredEmail = email;
          this.viewState = 'success';
          localStorage.removeItem('signup_form_data');

          // Instantly reset scroll to top so page doesn't get pushed to footer
          const html = document.documentElement;
          const prevScrollBehavior = html.style.scrollBehavior;
          html.style.scrollBehavior = 'auto';
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          html.style.scrollBehavior = prevScrollBehavior;

          // If the backend auto-verifies the user (e.g. in dev), skip the OTP modal
          if (response?.status === 'ACTIVE') {
            this.onEmailVerified();
          } else {
            sessionStorage.setItem('registered_email_for_verification', email);
            sessionStorage.setItem('otp_sent_timestamp', Date.now().toString());
            this.openVerificationModal(email);
          }
        },
        error: (err) => {
          this.isLoading = false;
          const rawMsg = extractErrorMessage(err, '');
          const lowerMsg = rawMsg.toLowerCase();

          if (
            err.status === 409 ||
            (lowerMsg.includes('email') && (lowerMsg.includes('exist') || lowerMsg.includes('already') || lowerMsg.includes('duplicate')))
          ) {
            this.signupError = 'Email address already exists.';
          } else if (lowerMsg.includes('firstname') || lowerMsg.includes('first name') || lowerMsg.includes('lastname') || lowerMsg.includes('last name')) {
            this.signupError = 'First name and last name must be at least 3 characters.';
          } else if (err.status === 0 || err.status >= 500) {
            this.signupError = 'Network error. Please try again later.';
          } else {
            this.signupError = rawMsg || 'Please verify your input details and try again.';
          }
        }
      });
    } else {
      this.signupForm.markAllAsTouched();
    }
  }

  ngOnDestroy(): void {
    if (this.formChangesSub) {
      this.formChangesSub.unsubscribe();
    }
  }

  onEmailVerified(): void {
    this.verificationSuccess = true;
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    html.style.scrollBehavior = prevScrollBehavior;
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  openVerificationModal(email: string): void {
    const dialogRef = this.dialog.open(EmailVerificationModalComponent, {
      data: { email },
      disableClose: true, // Force user to use close button or finish flow
      panelClass: 'bg-transparent',
      hasBackdrop: true,
      autoFocus: false,
      restoreFocus: false,
      scrollStrategy: this.overlay.scrollStrategies.noop(),
    });

    dialogRef.afterClosed().subscribe(verified => {
      if (verified) {
        this.onEmailVerified();
      }
    });
  }
}
