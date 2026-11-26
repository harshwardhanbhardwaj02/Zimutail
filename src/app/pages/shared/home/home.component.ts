import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html'
})
export class HomeComponent {
  selectedMethod: 'manual' | 'ai' = 'manual';

  selectMethod(method: 'manual' | 'ai'): void {
    this.selectedMethod = method;
  }

  getRecommendationRoute(): string {
    return this.selectedMethod === 'manual' ? '/manual-measurements' : '/ai-video-measurements';
  }
}
