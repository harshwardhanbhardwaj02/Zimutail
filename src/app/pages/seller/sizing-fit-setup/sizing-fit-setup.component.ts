import { Component, inject, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SellerSizingService } from './services/seller-sizing.service';
import { SizingStepperComponent } from './components/sizing-stepper/sizing-stepper.component';
import { SizingStepFooterComponent } from './components/sizing-step-footer/sizing-step-footer.component';
import { Step1ProductTypeComponent } from './steps/step1-product-type/step1-product-type.component';
import { Step2SizeChartComponent } from './steps/step2-size-chart/step2-size-chart.component';
import { Step3FitGuideComponent } from './steps/step3-fit-guide/step3-fit-guide.component';
import { Step4ReviewComponent } from './steps/step4-review/step4-review.component';
import { SellerIconComponent } from '../shared/seller-icon/seller-icon.component';

@Component({
  selector: 'app-sizing-fit-setup',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SizingStepperComponent,
    SizingStepFooterComponent,
    Step1ProductTypeComponent,
    Step2SizeChartComponent,
    Step3FitGuideComponent,
    Step4ReviewComponent,
    SellerIconComponent
  ],
  templateUrl: './sizing-fit-setup.html'
})
export class SizingFitSetupComponent implements OnDestroy {
  readonly sizingService = inject(SellerSizingService);

  readonly canContinue = computed(() => {
    const step = this.sizingService.currentStep();
    if (step === 1) {
      const pt = this.sizingService.productType();
      return !!(pt.productName?.trim() && pt.sku?.trim() && pt.category);
    }
    if (step === 2) {
      // Figma Note 25: At least one row required to continue
      return this.sizingService.sizeChart().rows.length > 0;
    }
    return true;
  });

  onStepSelect(stepId: number): void {
    this.sizingService.goToStep(stepId);
  }

  onBack(): void {
    this.sizingService.prevStep();
  }

  onNext(): void {
    this.sizingService.nextStep();
  }

  onSaveDraft(): void {
    this.sizingService.saveDraft();
  }

  onCancel(): void {
    this.sizingService.saveDraftAndExit();
  }

  onPublish(): void {
    this.sizingService.publishGuide();
  }

  ngOnDestroy(): void {
    this.sizingService.autoSaveDraftOnLeave();
  }
}
