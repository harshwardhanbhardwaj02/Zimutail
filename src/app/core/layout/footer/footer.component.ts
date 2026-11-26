import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * FooterComponent
 * ----------------
 * Displays the application footer with:
 * - Brand information (Zimutail)
 * - Product, Company, and Connect links
 * - Social media icons
 *
 * This is a presentational (UI-only) component
 * with no business logic.
 */

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './footer.html'
})
export class FooterComponent {
  authService = inject(AuthService);
  currentYear: number = new Date().getFullYear();

  scrollToAuthForm(): void {
    const card = document.getElementById('authFormCard');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}
