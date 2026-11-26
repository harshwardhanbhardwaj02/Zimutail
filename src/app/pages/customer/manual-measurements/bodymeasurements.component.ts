import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProfileService, Profile } from '../../../core/services/profile.service';
import { Subscription } from 'rxjs';


/**
 * MeasurementComponent
 * --------------------
 * Handles manual body measurement inputs.
 * Features:
 * - Reactive Form for Bust, Waist, Neck, Hips.
 * - Interactive Selectors: CM/INCH unit toggle, Body Region toggle, Male/Female selection cards.
 * - Simulates loading/saving state.
 */
@Component({
  selector: 'app-bodymeasurements',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './bodymeasurements.html'
})
export class MeasurementComponent implements OnInit, OnDestroy {
  measurementForm!: FormGroup;
  selectedUnit: 'cm' | 'inch' = 'cm';
  selectedGender: 'male' | 'female' = 'male';
  isSaving = false;
  saveSuccess = false;
  private subscriptions: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.measurementForm = this.fb.group({
      length: ['', [Validators.required]],
      neck: ['', [Validators.required]],
      bust: ['', [Validators.required]],
      waist: ['', [Validators.required]],
      hips: ['', [Validators.required]]
    });
    this.updateValidators();

    this.subscriptions.add(
      this.profileService.selectedMember$.subscribe(member => {
        if (member) {
          this.populateForm(member);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  populateForm(member: Profile): void {
    this.selectedGender = member.gender === 'Female' ? 'female' : 'male';
    
    // Values in Profile are in CM
    const getVal = (region: string) => {
      const val = member.measurements.find(m => m.region === region || (region === 'Chest' && m.region === 'Bust'))?.value;
      return val ? Math.round(Number(val)) : '';
    };

    let patchValues: any = {
      length: getVal('Length'),
      neck: getVal('Neck'),
      bust: getVal('Chest') || getVal('Bust'),
      waist: getVal('Waist'),
      hips: getVal('Hips')
    };

    // If current unit is inch, convert before patching
    if (this.selectedUnit === 'inch') {
      ['length', 'neck', 'bust', 'waist', 'hips'].forEach(field => {
        if (patchValues[field]) {
          patchValues[field] = Math.round(Number(patchValues[field]) / 2.54);
        }
      });
    }

    this.measurementForm.patchValue(patchValues);
  }

  // Set the unit (cm/inch) and perform conversion
  setUnit(unit: 'cm' | 'inch'): void {
    if (this.selectedUnit === unit) return;

    const patchValues: any = {};
    const fields = ['length', 'neck', 'bust', 'waist', 'hips'];

    fields.forEach(field => {
      const val = this.measurementForm.get(field)?.value;
      if (val !== null && val !== undefined && val !== '' && !isNaN(Number(val))) {
        if (unit === 'inch') {
          // cm to inch (divide by 2.54, round to whole number)
          patchValues[field] = Math.round(Number(val) / 2.54);
        } else {
          // inch to cm (multiply by 2.54, round to whole number)
          patchValues[field] = Math.round(Number(val) * 2.54);
        }
      }
    });

    this.selectedUnit = unit;
    this.measurementForm.patchValue(patchValues, { emitEvent: false });
    this.updateValidators();
  }

  // Set the gender (male/female)
  setGender(gender: 'male' | 'female'): void {
    this.selectedGender = gender;
  }

  private updateValidators(): void {
    if (!this.measurementForm) return;

    const fields = [
      { name: 'length', minCm: 20, maxCm: 150, minIn: 8, maxIn: 60 },
      { name: 'neck', minCm: 20, maxCm: 60, minIn: 8, maxIn: 24 },
      { name: 'bust', minCm: 50, maxCm: 200, minIn: 20, maxIn: 80 },
      { name: 'waist', minCm: 40, maxCm: 160, minIn: 15, maxIn: 65 },
      { name: 'hips', minCm: 50, maxCm: 200, minIn: 20, maxIn: 80 }
    ];

    fields.forEach(field => {
      const ctrl = this.measurementForm.get(field.name);
      if (ctrl) {
        ctrl.enable({ emitEvent: false });
        const minVal = this.selectedUnit === 'cm' ? field.minCm : field.minIn;
        const maxVal = this.selectedUnit === 'cm' ? field.maxCm : field.maxIn;
        ctrl.setValidators([Validators.required, Validators.min(minVal), Validators.max(maxVal)]);
        ctrl.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  // Form submit handler
  onSubmit(): void {
    if (this.measurementForm.valid && !this.isSaving) {
      this.isSaving = true;
      this.saveSuccess = false;

      // Extract values from form, convert to CM if they are INCH, because profile.service expects CM internally
      let formVals = this.measurementForm.value;
      if (this.selectedUnit === 'inch') {
        formVals = {
          length: Math.round(Number(formVals.length) * 2.54),
          neck: Math.round(Number(formVals.neck) * 2.54),
          bust: Math.round(Number(formVals.bust) * 2.54),
          waist: Math.round(Number(formVals.waist) * 2.54),
          hips: Math.round(Number(formVals.hips) * 2.54),
        };
      } else {
        formVals = {
          length: Math.round(Number(formVals.length)),
          neck: Math.round(Number(formVals.neck)),
          bust: Math.round(Number(formVals.bust)),
          waist: Math.round(Number(formVals.waist)),
          hips: Math.round(Number(formVals.hips)),
        };
      }

      // Update the selected member via ProfileService
      const selected = this.profileService.selectedMember;
      if (selected) {
        this.profileService.updateMember(selected.id, {
           measurements: [
              { region: selected.gender === 'Female' ? 'Bust' : 'Chest', value: formVals.bust },
              { region: 'Waist', value: formVals.waist },
              { region: 'Hips', value: formVals.hips },
              { region: 'Neck', value: formVals.neck },
              { region: 'Length', value: formVals.length }
           ]
        });
      }

      // Simulate API saving with 1.5 seconds latency for UX
      setTimeout(() => {
        this.isSaving = false;
        this.saveSuccess = true;
        
        // Hide success alert after 2.5 seconds
        setTimeout(() => {
          this.saveSuccess = false;
          // Redirect to dashboard manual tab to see measurements
          this.router.navigate(['/dashboard'], { queryParams: { tab: 'manual' } });
        }, 2500);

      }, 1500);
    } else {
      this.measurementForm.markAllAsTouched();
    }
  }
}
