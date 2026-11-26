import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';

import { NavbarComponent } from './core/layout/header/navbar.component';
import { FooterComponent } from './core/layout/footer/footer.component';
import { ChatbotComponent } from './shared/components/chatbot/chatbot.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    NavbarComponent,
    FooterComponent,
    ChatbotComponent
  ],
  templateUrl: './app.html'
})
export class App {
  private router = inject(Router);

  // Track the current URL as an Angular Signal
  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e: NavigationEnd) => e.urlAfterRedirects || e.url)
    ),
    { initialValue: this.router.url }
  );

  // Returns true if the user is currently on any /seller route
  readonly isSellerRoute = computed(() => {
    const url = this.currentUrl() || '';
    return url.startsWith('/seller');
  });
}
