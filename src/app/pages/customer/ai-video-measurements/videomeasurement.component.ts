import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProfileService, Profile } from '../../../core/services/profile.service';
import { Subscription } from 'rxjs';


/**
 * VideoMeasurementComponent
 * -------------------------
 * Handles AI video measurement upload, live webcam capture, and processing simulation.
 * Includes interactive upload trigger, processing milestones, and success state.
 */
@Component({
  selector: 'app-videomeasurement',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './videomeasurement.html'
})
export class VideoMeasurementComponent implements OnInit, OnDestroy {
  selectedFile: File | null = null;
  selectedFileName = '';
  selectedGender: 'male' | 'female' | '' = 'male';
  selectedRegion: 'torso' | 'waist' | 'hips' | 'neck' | '' = '';
  selectedUnit: 'cm' | 'inch' = 'cm';

  // Webcam Capture States
  isWebcamActive = false;
  stream: MediaStream | null = null;
  captureSeconds = 0;
  captureInterval: any;
  webcamError = '';

  // Visual Processing States
  isProcessing = false;
  processingProgress = 0;
  processingStep = '';
  showSuccess = false;
  showResults = false;

  // Results State
  results: {
    neck: { cm: number; inch: number };
    torso: { cm: number; inch: number };
    waist: { cm: number; inch: number };
    hips: { cm: number; inch: number };
  } | null = null;

  currentMember: Profile | null = null;
  private subscriptions: Subscription = new Subscription();

  constructor(private router: Router, private profileService: ProfileService) {}

  ngOnInit(): void {
    this.subscriptions.add(
      this.profileService.selectedMember$.subscribe(member => {
        if (member) {
          this.currentMember = member;
          this.selectedGender = member.gender === 'Female' ? 'female' : 'male';
          
          const getVal = (region: string) => member.measurements.find(m => m.region === region || (region === 'Chest' && m.region === 'Bust'))?.value || 0;
          
          if (getVal('Neck') > 0 || getVal('Waist') > 0) {
            this.results = {
              neck: { cm: getVal('Neck'), inch: Math.round(getVal('Neck') / 2.54 * 10) / 10 },
              torso: { cm: getVal('Chest') || getVal('Bust'), inch: Math.round((getVal('Chest') || getVal('Bust')) / 2.54 * 10) / 10 },
              waist: { cm: getVal('Waist'), inch: Math.round(getVal('Waist') / 2.54 * 10) / 10 },
              hips: { cm: getVal('Hips'), inch: Math.round(getVal('Hips') / 2.54 * 10) / 10 }
            };
          }
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.stopWebcamTracks();
    this.subscriptions.unsubscribe();
  }

  setGender(gender: 'male' | 'female' | ''): void {
    this.selectedGender = gender;
    if (this.showResults) {
      this.generateMockResults();
    }
  }

  setRegion(region: 'torso' | 'waist' | 'hips' | 'neck' | ''): void {
    this.selectedRegion = region;
  }

  setUnit(unit: 'cm' | 'inch'): void {
    this.selectedUnit = unit;
  }

  // UNUSED: The following file-upload handling methods are unused because the dropzone 
  // has been removed from the UI per mockup alignment. Keeping them in case they're reused.
  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
      this.webcamError = '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.selectedFile = file;
      this.selectedFileName = file.name;
      this.webcamError = '';
    }
  }

  clearFile(): void {
    this.selectedFile = null;
    this.selectedFileName = '';
    this.isProcessing = false;
    this.processingProgress = 0;
    this.processingStep = '';
    this.showSuccess = false;
    this.showResults = false;
    this.results = null;
    this.stopWebcamTracks();
    this.isWebcamActive = false;
    this.webcamError = '';
  }

  // Webcam operations
  async startWebcam(): Promise<void> {
    this.clearFile();
    this.webcamError = '';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      this.isWebcamActive = true;
      this.captureSeconds = 0;

      // Bind stream to video element in template
      setTimeout(() => {
        const videoEl = document.getElementById('webcam-preview') as HTMLVideoElement;
        if (videoEl && this.stream) {
          videoEl.srcObject = this.stream;
        }
      }, 100);

      this.captureInterval = setInterval(() => {
        this.captureSeconds++;
      }, 1000);
    } catch (err) {
      this.webcamError = 'Camera access is unavailable. Allow camera permission in your browser settings, then try again.';
      this.isWebcamActive = false;
    }
  }

  stopWebcamAndAnalyze(): void {
    this.stopWebcamTracks();
    this.isWebcamActive = false;
    
    // Simulate capturing completed - move directly to AI analysis
    this.isProcessing = true;
    this.processingProgress = 0;
    this.processingStep = 'Processing recorded video stream...';
    this.runAnalysisSteps();
  }

  private stopWebcamTracks(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.captureInterval) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
    }
  }

  // UNUSED: Trigger analysis simulation for uploaded file (unused since dropzone was removed)
  startAnalysis(): void {
    if (!this.selectedFile) return;

    this.isProcessing = true;
    this.processingProgress = 0;
    this.processingStep = 'Uploading video file...';
    this.runAnalysisSteps();
  }

  private runAnalysisSteps(): void {
    const intervals = [
      { progress: 15, step: 'Uploading video file (100% completed)...' },
      { progress: 40, step: 'Detecting body contour and silhouette...' },
      { progress: 65, step: 'Locating body landmark points...' },
      { progress: 85, step: 'Analyzing dimensions for ' + this.selectedRegion.toUpperCase() + '...' },
      { progress: 100, step: 'Fit calculations complete!' }
    ];

    let currentStepIdx = 0;

    const timer = setInterval(() => {
      if (currentStepIdx < intervals.length) {
        const stepInfo = intervals[currentStepIdx];
        this.processingProgress = stepInfo.progress;
        this.processingStep = stepInfo.step;
        currentStepIdx++;
      } else {
        clearInterval(timer);
        this.isProcessing = false;
        this.showSuccess = true;
        this.generateMockResults();

        // Reveal the results table and stop showing upload
        setTimeout(() => {
          this.showSuccess = false;
          this.showResults = true;
        }, 1500);
      }
    }, 1000);
  }

  private generateMockResults(): void {
    if (this.currentMember) {
      const getVal = (region: string) => this.currentMember!.measurements.find(m => m.region === region || (region === 'Chest' && m.region === 'Bust'))?.value || 0;
      
      this.results = {
        neck: { cm: getVal('Neck'), inch: Math.round(getVal('Neck') / 2.54 * 10) / 10 },
        torso: { cm: getVal('Chest') || getVal('Bust'), inch: Math.round((getVal('Chest') || getVal('Bust')) / 2.54 * 10) / 10 },
        waist: { cm: getVal('Waist'), inch: Math.round(getVal('Waist') / 2.54 * 10) / 10 },
        hips: { cm: getVal('Hips'), inch: Math.round(getVal('Hips') / 2.54 * 10) / 10 }
      };
    } else {
      if (this.selectedGender === 'male') {
        this.results = {
          neck: { cm: 39.5, inch: 15.6 },
          torso: { cm: 102.0, inch: 40.2 },
          waist: { cm: 88.0, inch: 34.6 },
          hips: { cm: 104.5, inch: 41.1 }
        };
      } else {
        this.results = {
          neck: { cm: 34.2, inch: 13.5 },
          torso: { cm: 92.0, inch: 36.2 },
          waist: { cm: 72.5, inch: 28.5 },
          hips: { cm: 98.0, inch: 38.6 }
        };
      }
    }
  }

  saveToProfile(): void {
    if (this.currentMember) {
      this.profileService.updateMember(this.currentMember.id, { hasAIScan: true });
    }
    // Navigate to dashboard
    this.router.navigate(['/dashboard']);
  }
}
