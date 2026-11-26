import { Component, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SellerSizingService } from '../../services/seller-sizing.service';
import { FitType } from '../../models/seller-sizing.models';
import { SizingOptionCardComponent } from '../../components/sizing-option-card/sizing-option-card.component';
import { SellerIconComponent } from '../../../shared/seller-icon/seller-icon.component';
import { SellerButtonComponent } from '../../../shared/seller-button/seller-button.component';

@Component({
  selector: 'app-step3-fit-guide',
  standalone: true,
  imports: [CommonModule, FormsModule, SizingOptionCardComponent, SellerIconComponent, SellerButtonComponent],
  templateUrl: './step3-fit-guide.html'
})
export class Step3FitGuideComponent {
  readonly sizingService = inject(SellerSizingService);
  readonly fitGuide = this.sizingService.fitGuide;
  readonly isDemoOpen = signal(false);

  selectFitType(type: FitType): void {
    this.sizingService.updateFitGuide({ fitType: type });
  }

  onFieldChange(field: string, value: string): void {
    this.sizingService.updateFitGuide({ [field]: value });
  }

  toggleAIVideo(): void {
    this.sizingService.updateFitGuide({
      aiVideoEnabled: !this.fitGuide().aiVideoEnabled
    });
  }

  previewDemo(): void {
    this.isDemoOpen.set(true);
  }

  closeDemo(): void {
    this.isDemoOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isDemoOpen.set(false);
  }
}

