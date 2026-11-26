import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerButtonComponent } from '../../../shared/seller-button/seller-button.component';

@Component({
  selector: 'app-sizing-step-footer',
  standalone: true,
  imports: [CommonModule, SellerButtonComponent],
  templateUrl: './sizing-step-footer.html'
})
export class SizingStepFooterComponent {
  @Input() currentStep = 1;
  @Input() totalSteps = 4;
  @Input() canContinue = true;
  @Input() continueLabel = 'Next';
  @Input() showSaveDraft = false;

  @Output() back = new EventEmitter<void>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();
  @Output() publish = new EventEmitter<void>();

  get isFirstStep(): boolean {
    return this.currentStep === 1;
  }

  get isLastStep(): boolean {
    return this.currentStep === this.totalSteps;
  }

  onPrimaryAction(): void {
    if (this.isLastStep) {
      this.publish.emit();
    } else {
      this.next.emit();
    }
  }
}

