import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardStepItem } from '../../models/seller-sizing.models';
import { SellerIconComponent } from '../../../shared/seller-icon/seller-icon.component';

@Component({
  selector: 'app-sizing-stepper',
  standalone: true,
  imports: [CommonModule, SellerIconComponent],
  templateUrl: './sizing-stepper.html'
})
export class SizingStepperComponent {
  @Input() steps: WizardStepItem[] = [];
  
  private _activeStep = 1;
  @Input()
  set activeStep(val: any) {
    this._activeStep = Number(val) || 1;
  }
  get activeStep(): number {
    return this._activeStep;
  }

  @Output() stepSelect = new EventEmitter<number>();

  onSelect(stepId: number): void {
    // Only allow jumping to previous completed steps or current
    if (stepId <= this.activeStep) {
      this.stepSelect.emit(stepId);
    }
  }
}

