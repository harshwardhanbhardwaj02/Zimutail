import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerSizingService } from '../../services/seller-sizing.service';
import { SellerIconComponent } from '../../../shared';

@Component({
  selector: 'app-step4-review',
  standalone: true,
  imports: [CommonModule, SellerIconComponent],
  templateUrl: './step4-review.html'
})
export class Step4ReviewComponent {
  readonly sizingService = inject(SellerSizingService);

  readonly productType = this.sizingService.productType;
  readonly sizeChart = this.sizingService.sizeChart;
  readonly fitGuide = this.sizingService.fitGuide;

  readonly unitDisplay = computed(() => {
    return this.sizeChart().unit === 'cm' ? 'Centimeters' : 'Inches';
  });

  readonly fitTypeLabel = computed(() => {
    const type = this.fitGuide().fitType;
    if (!type) return 'Regular Fit';
    return type.charAt(0).toUpperCase() + type.slice(1) + ' Fit';
  });
}
