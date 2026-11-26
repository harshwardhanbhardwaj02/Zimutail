import { Component, OnInit, AfterViewInit, OnDestroy, HostListener, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProfileService, Profile, BodyMeasurement } from '../../../core/services/profile.service';
import { Subscription, Subject, Observable } from 'rxjs';
import { UnitToggleComponent } from '../../../shared/components/unit-toggle/unit-toggle';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { ComponentCanDeactivate } from '../../../core/guards/unsaved-changes.guard';

export interface MeasurementBound {
  minCm: number;
  maxCm: number;
  minIn: number;
  maxIn: number;
}

export const MEASUREMENT_BOUNDS: Record<string, MeasurementBound> = {
  Length: { minCm: 20, maxCm: 150, minIn: 8, maxIn: 60 },
  Neck:   { minCm: 20, maxCm: 60,  minIn: 8, maxIn: 24 },
  Chest:  { minCm: 50, maxCm: 200, minIn: 20, maxIn: 80 },
  Bust:   { minCm: 50, maxCm: 200, minIn: 20, maxIn: 80 },
  Waist:  { minCm: 40, maxCm: 160, minIn: 15, maxIn: 65 },
  Hips:   { minCm: 50, maxCm: 200, minIn: 20, maxIn: 80 }
};

@Component({
  selector: 'app-profilemanagement',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, FormsModule, UnitToggleComponent, ModalComponent],
  templateUrl: './profilemanagement.html',
  
})
export class ProfileManagementComponent implements OnInit, AfterViewInit, OnDestroy, ComponentCanDeactivate {
  profileForm!: FormGroup;
  addMemberForm!: FormGroup;
  isDropdownOpen = false;

  isSavingProfile = false;
  profileSuccess = false;
  showAddMemberModal = false;
  showMaxReachedModal = false;
  showDeleteModal = false;
  showUnsavedModal = false;
  showConfirmSaveModal = false;
  selectedMemberId = 'primary';
  selectedUnit: 'cm' | 'inch' = 'cm';
  canScrollLeft = false;
  canScrollRight = false;
  
  members: Profile[] = [];
  localMeasurements: BodyMeasurement[] = [];

  private pendingNavigationSubject: Subject<boolean> | null = null;
  private pendingMemberSwitchId: string | null = null;

  private subscriptions: Subscription = new Subscription();

  @ViewChild('memberScroller')
  memberScroller!: ElementRef;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    // Initialize profile form with Name and Gender
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[a-zA-Z\\s.]+$')]],
      gender: ['Male', [Validators.required]]
    });

    // Initialize add member form
    this.addMemberForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[a-zA-Z\\s.]+$')]],
      gender: ['Male', [Validators.required]]
    });

    // Subscribe to members list
    this.subscriptions.add(
      this.profileService.members$.subscribe(members => {
        this.members = members;
        setTimeout(() => {
          this.centerSelectedMember(false);
          this.updateArrowStates();
        }, 50);
      })
    );

    // Subscribe to selected member
    this.subscriptions.add(
      this.profileService.selectedMember$.subscribe(member => {
        if (member) {
          this.selectedMemberId = member.id;
          
          this.profileForm.reset({
            name: `${member.firstName} ${member.lastName}`.trim(),
            gender: member.gender
          });

          // Fetch and copy measurements to local copy (converting if unit is inch)
          const factor = this.selectedUnit === 'inch' ? 1 / 2.54 : 1;
          this.localMeasurements = member.measurements.map(meas => {
            let region = meas.region;
            if (region === 'Bust' || region === 'Chest') {
              region = 'Chest'; // internally use 'Chest' for comparison
            }
            return {
              region,
              value: meas.value ? Math.round(meas.value * factor) : 0
            };
          });

          this.ensureAllMeasurements();
          this.profileForm.markAsPristine();

          setTimeout(() => {
            this.centerSelectedMember(true);
            this.updateArrowStates();
          }, 50);
        }
      })
    );
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.centerSelectedMember(false);
      this.updateArrowStates();
    }, 100);
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.centerSelectedMember(false);
    this.updateArrowStates();
  }

  isMobile(): boolean {
    return typeof window !== 'undefined' && window.innerWidth < 640;
  }

  centerSelectedMember(smooth: boolean = true): void {
    if (!this.memberScroller?.nativeElement) return;

    const container = this.memberScroller.nativeElement;
    const index = this.members.findIndex(m => m.id === this.selectedMemberId);
    if (index === -1) return;

    const cards = container.children;
    const selectedCard = cards[index] as HTMLElement;
    if (!selectedCard) return;

    if (this.isMobile()) {
      const cardRect = selectedCard.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const currentCardCenter = cardRect.left + cardRect.width / 2;
      const containerCenter = containerRect.left + containerRect.width / 2;
      const diff = currentCardCenter - containerCenter;

      if (Math.abs(diff) > 2) {
        container.scrollBy({
          left: diff,
          behavior: smooth ? 'smooth' : 'auto'
        });
      }
    } else {
      // Bigger screens (tablet/desktop): Ensure the selected profile is fully in view
      const cardRect = selectedCard.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (index === 0) {
        if (container.scrollLeft > 0) {
          container.scrollTo({
            left: 0,
            behavior: smooth ? 'smooth' : 'auto'
          });
          setTimeout(() => this.updateArrowStates(), 300);
        }
      } else if (index === this.members.length - 1 && cardRect.right > containerRect.right) {
        container.scrollTo({
          left: container.scrollWidth - container.clientWidth,
          behavior: smooth ? 'smooth' : 'auto'
        });
        setTimeout(() => this.updateArrowStates(), 300);
      } else if (cardRect.left < containerRect.left) {
        const diff = cardRect.left - containerRect.left;
        container.scrollBy({
          left: diff,
          behavior: smooth ? 'smooth' : 'auto'
        });
        setTimeout(() => this.updateArrowStates(), 300);
      } else if (cardRect.right > containerRect.right) {
        const diff = cardRect.right - containerRect.right;
        container.scrollBy({
          left: diff,
          behavior: smooth ? 'smooth' : 'auto'
        });
        setTimeout(() => this.updateArrowStates(), 300);
      }
    }
  }

  updateArrowStates(): void {
    if (this.isMobile()) {
      const currentIndex = this.members.findIndex(m => m.id === this.selectedMemberId);
      this.canScrollLeft = currentIndex > 0;
      this.canScrollRight = currentIndex >= 0 && currentIndex < this.members.length - 1;
    } else {
      if (!this.memberScroller?.nativeElement) {
        this.canScrollLeft = false;
        this.canScrollRight = false;
        return;
      }
      const container = this.memberScroller.nativeElement;
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 5) {
        this.canScrollLeft = false;
        this.canScrollRight = false;
      } else {
        this.canScrollLeft = container.scrollLeft > 5;
        this.canScrollRight = container.scrollLeft < maxScrollLeft - 5;
      }
    }
  }

  onScrollerScroll(): void {
    if (!this.isMobile()) {
      this.updateArrowStates();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.pendingNavigationSubject) {
      this.pendingNavigationSubject.complete();
      this.pendingNavigationSubject = null;
    }
  }

  ensureAllMeasurements() {
    const regions = ['Length', 'Chest', 'Waist', 'Hips', 'Neck'];
    const updated: BodyMeasurement[] = [];
    regions.forEach(r => {
      const existing = this.localMeasurements.find(m => m.region === r);
      if (existing) {
        updated.push(existing);
      } else {
        updated.push({ region: r, value: 0 });
      }
    });
    this.localMeasurements = updated;
  }

  setUnit(unit: 'cm' | 'inch') {
    if (this.selectedUnit === unit) return;

    const factor = unit === 'cm' ? 2.54 : 1 / 2.54;
    this.selectedUnit = unit;
    
    this.localMeasurements.forEach(meas => {
      if (meas.value) {
        meas.value = Math.round(meas.value * factor);
      }
    });
  }

  scrollMembers(direction: 'left' | 'right') {
    if (this.isMobile()) {
      const currentIndex = this.members.findIndex(m => m.id === this.selectedMemberId);
      if (direction === 'left' && this.canScrollLeft && currentIndex > 0) {
        this.selectMember(this.members[currentIndex - 1].id);
      } else if (direction === 'right' && this.canScrollRight && currentIndex < this.members.length - 1) {
        this.selectMember(this.members[currentIndex + 1].id);
      }
      return;
    }

    if (!this.memberScroller?.nativeElement) return;
    const container = this.memberScroller.nativeElement;
    const firstCard = container.firstElementChild as HTMLElement;
    const scrollAmount = firstCard ? (firstCard.offsetWidth + 16) : 208;

    if (direction === 'right') {
      if (this.canScrollRight) {
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        setTimeout(() => this.updateArrowStates(), 300);
      }
    } else {
      if (this.canScrollLeft) {
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        setTimeout(() => this.updateArrowStates(), 300);
      }
    }
  }

  get selectedMember(): Profile | undefined {
    return this.members.find(m => m.id === this.selectedMemberId) || this.members[0];
  }

  selectMember(id: string): void {
    if (this.selectedMemberId === id) {
      this.centerSelectedMember(true);
      return;
    }
    if (this.hasUnsavedChanges()) {
      this.pendingMemberSwitchId = id;
      this.showUnsavedModal = true;
      return;
    }
    this.profileService.selectMember(id);
  }

  openAddMemberModal(): void {
    if (this.members.length >= 5) {
      this.showMaxReachedModal = true;
    } else {
      this.addMemberForm.reset({
        name: '',
        gender: 'Male'
      });
      this.showAddMemberModal = true;
    }
  }

  closeMaxReachedModal(): void {
    this.showMaxReachedModal = false;
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeAddMemberModal(): void {
    this.showAddMemberModal = false;
  }

  handleAddMember(): void {
    if (this.addMemberForm.valid) {
      const formVal = this.addMemberForm.value;
      this.profileService.addMember(formVal.name, formVal.gender);
      this.showAddMemberModal = false;
    }
  }

  allowOnlyNameCharacters(event: KeyboardEvent): void {
    if (['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'].includes(event.key)) {
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      return;
    }
    // Allow alphabets, spaces, and dot
    if (!/^[a-zA-Z\s.]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  onNameInput(form: 'profile' | 'addMember', event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/[^a-zA-Z\s.]/g, '');
    if (input.value !== sanitized) {
      input.value = sanitized;
      if (form === 'profile') {
        this.profileForm.get('name')?.setValue(sanitized);
      } else {
        this.addMemberForm.get('name')?.setValue(sanitized);
      }
    }
  }

  getMin(region: string): number {
    const bound = MEASUREMENT_BOUNDS[region];
    if (!bound) return 0;
    return this.selectedUnit === 'cm' ? bound.minCm : bound.minIn;
  }

  getMax(region: string): number {
    const bound = MEASUREMENT_BOUNDS[region];
    if (!bound) return 500;
    return this.selectedUnit === 'cm' ? bound.maxCm : bound.maxIn;
  }

  getMeasurementError(region: string, value: any): string | null {
    if (value === null || value === undefined || value === '' || value === 0) {
      return null;
    }
    const num = Number(value);
    if (isNaN(num)) {
      return 'Must be a valid number';
    }
    const min = this.getMin(region);
    const max = this.getMax(region);
    const unit = this.selectedUnit === 'inch' ? 'in' : 'cm';
    if (num < min) {
      return `Must be at least ${min} ${unit}`;
    }
    if (num > max) {
      return `Cannot exceed ${max} ${unit}`;
    }
    return null;
  }

  hasMeasurementErrors(): boolean {
    return this.localMeasurements.some(m => this.getMeasurementError(m.region, m.value) !== null);
  }

  requestSaveProfile(): void {
    if (this.profileForm.valid && !this.hasMeasurementErrors()) {
      this.showConfirmSaveModal = true;
    }
  }

  closeConfirmSaveModal(): void {
    this.showConfirmSaveModal = false;
  }

  saveProfile(): void {
    if (this.profileForm.valid && !this.hasMeasurementErrors()) {
      this.showConfirmSaveModal = false;
      this.isSavingProfile = true;
      const fullName = this.profileForm.get('name')?.value || '';
      const parts = fullName.trim().split(/\s+/);
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ') || '';
      const gender = this.profileForm.get('gender')?.value;

      // Convert local measurements back to cm for service
      const factor = this.selectedUnit === 'inch' ? 2.54 : 1;
      const measurementsForService = this.localMeasurements.map(meas => {
        let region = meas.region;
        if (region === 'Chest') {
          region = gender === 'Female' ? 'Bust' : 'Chest';
        }
        return {
          region,
          value: meas.value ? Math.round(meas.value * factor) : 0
        };
      });

      this.profileService.updateMember(this.selectedMemberId, {
        firstName,
        lastName,
        gender,
        measurements: measurementsForService
      });

      this.isSavingProfile = false;
      this.profileSuccess = true;
      
      setTimeout(() => this.profileSuccess = false, 3000);
      this.profileForm.markAsPristine();
    }
  }

  openDeleteModal(): void {
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  confirmDeleteProfile(): void {
    this.profileService.deleteMember(this.selectedMemberId);
    this.showDeleteModal = false;
  }

  hasUnsavedChanges(): boolean {
    return this.profileForm ? this.profileForm.dirty : false;
  }

  canDeactivate(): boolean | Observable<boolean> {
    if (!this.hasUnsavedChanges()) {
      return true;
    }
    this.showUnsavedModal = true;
    this.pendingNavigationSubject = new Subject<boolean>();
    return this.pendingNavigationSubject.asObservable();
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  handleExit(): void {
    if (this.hasUnsavedChanges()) {
      this.showUnsavedModal = true;
    } else {
      this.router.navigate(['/']);
    }
  }

  closeUnsavedModal(): void {
    this.showUnsavedModal = false;
    this.pendingMemberSwitchId = null;
    if (this.pendingNavigationSubject) {
      this.pendingNavigationSubject.next(false);
      this.pendingNavigationSubject.complete();
      this.pendingNavigationSubject = null;
    }
  }

  confirmLeave(): void {
    this.showUnsavedModal = false;
    this.profileForm.markAsPristine();

    if (this.pendingMemberSwitchId) {
      const targetId = this.pendingMemberSwitchId;
      this.pendingMemberSwitchId = null;
      this.profileService.selectMember(targetId);
      return;
    }

    if (this.pendingNavigationSubject) {
      this.pendingNavigationSubject.next(true);
      this.pendingNavigationSubject.complete();
      this.pendingNavigationSubject = null;
    } else {
      this.router.navigate(['/']);
    }
  }

  saveAndProceed(): void {
    if (this.profileForm.valid && !this.hasMeasurementErrors()) {
      this.saveProfile();
      this.confirmLeave();
    }
  }
}
