import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SubnavComponent, DashboardTab } from '../../../shared/components/subnav/subnav';
import { BrandCardComponent } from '../../../shared/components/brand-card/brand-card';
import { UnitToggleComponent } from '../../../shared/components/unit-toggle/unit-toggle';
import { ProfileService, Profile } from '../../../core/services/profile.service';
import { AuthService } from '../../../core/services/auth.service';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, SubnavComponent, BrandCardComponent, UnitToggleComponent],
  templateUrl: './dashboard.component.html',
  
})
export class DashboardComponent implements OnInit, OnDestroy {
  userName: string = '';
  activeTab: DashboardTab = 'ai';
  measurementUnit: 'cm' | 'inch' = 'cm';
  selectedMember: Profile | null = null;
  hasMeasurements: boolean = false;
  hoveredBrand: any = null;

  @ViewChild(SubnavComponent) subnav!: SubnavComponent;

  private subscriptions: Subscription = new Subscription();

  constructor(
    private profileService: ProfileService,
    private router: Router,
    private route: ActivatedRoute,
    public authService: AuthService
  ) {}

  onTabChange(tab: DashboardTab) {
    this.activeTab = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setUnit(unit: 'cm' | 'inch') {
    this.measurementUnit = unit;
    if (this.selectedMember) {
      this.updateDashboardData(this.selectedMember);
    }
  }

  onCreateProfileClick() {
    this.router.navigate(['/profile-management']);
  }

  onEditMeasurementsClick() {
    this.router.navigate(['/manual-measurements']);
  }

  onScanMeasurementClick() {
    this.router.navigate(['/ai-video-measurements']);
  }


  ngOnInit() {
    sessionStorage.removeItem('show_verify_email_once');

    // Auto-trigger for email verification removed as requested
    // Users can now trigger it manually from the header/nav bar

    this.subscriptions.add(
      this.route.queryParams.subscribe(params => {
        const tab = params['tab'];
        if (tab && (tab === 'ai' || tab === 'manual' || tab === 'sellers')) {
          this.activeTab = tab;
        }
      })
    );

    this.subscriptions.add(
      this.profileService.selectedMember$.subscribe(member => {
        if (member) {
          this.userName = member.firstName;
          this.updateDashboardData(member);
        }
      })
    );

    this.subscriptions.add(
      this.profileService.members$.subscribe(members => {
        this.updateProfilesCount(members.length);
      })
    );
  }

  ngOnDestroy() {

    this.subscriptions.unsubscribe();
  }

  updateProfilesCount(count: number) {
    const stat = this.statistics.find(s => s.title === 'Profiles');
    if (stat) {
      stat.value = count.toString();
      stat.subtext = count > 1 ? 'Family Account' : 'Personal Account';
    }
  }

  updateDashboardData(member: Profile) {
    this.selectedMember = member;
    // 1. Update latestScan name
    this.latestScan.userName = `${member.firstName} ${member.lastName}`;

    // 2. Fetch chest/bust, waist, hips, neck values in cm
    const chestVal = member.measurements.find(m => m.region === 'Chest' || m.region === 'Bust')?.value || 0;
    const waistVal = member.measurements.find(m => m.region === 'Waist')?.value || 0;
    const hipsVal = member.measurements.find(m => m.region === 'Hips')?.value || 0;
    const neckVal = member.measurements.find(m => m.region === 'Neck')?.value || 0;
    const lengthVal = member.measurements.find(m => m.region === 'Length')?.value || 0;

    this.hasMeasurements = chestVal > 0 || waistVal > 0 || hipsVal > 0 || neckVal > 0 || lengthVal > 0;

    const chestLabel = member.gender === 'Female' ? 'Bust' : 'Chest';
    const isCm = this.measurementUnit === 'cm';
    
    const formatValue = (valCm: number) => {
      if (!valCm) return '--';
      return isCm ? `${Math.round(valCm)} cm` : `${Math.round(valCm / 2.54)} inch`;
    };

    // Update latestScan measurements (remove shoulder width and inseam)
    this.latestScan.measurements = [
      { label: 'Length', value: formatValue(lengthVal), confidence: '93%' },
      { label: chestLabel, value: formatValue(chestVal), confidence: '97%' },
      { label: 'Waist', value: formatValue(waistVal), confidence: '96%' },
      { label: 'Hips', value: formatValue(hipsVal), confidence: '95%' },
      { label: 'Neck', value: formatValue(neckVal), confidence: '94%' }
    ];

    // 3. Update Manual Measurements for the form
    const getVal = (region: string) => {
      const val = member.measurements.find(m => m.region === region)?.value || 0;
      if (!val) return '';
      return isCm ? Math.round(val) : Math.round(val / 2.54);
    };

    this.manualMeasurements = [
      { label: 'Length', value: getVal('Length') },
      { label: chestLabel, value: getVal('Chest') || getVal('Bust') || '' },
      { label: 'Waist', value: getVal('Waist') },
      { label: 'Hips', value: getVal('Hips') },
      { label: 'Neck', value: getVal('Neck') }
    ];

    // 4. Update Body Profile card dynamically compared to US Size M
    const chestInches = Math.round(chestVal / 2.54);
    const waistInches = Math.round(waistVal / 2.54);
    const hipsInches = Math.round(hipsVal / 2.54);
    const neckInches = Math.round(neckVal / 2.54);
    const lengthInches = Math.round(lengthVal / 2.54);

    const averages = {
      Chest: 38,
      Waist: 33,
      Hips: 38,
      Neck: 14,
      Length: 26
    };

    const chestDiff = chestInches - averages.Chest;
    const waistDiff = waistInches - averages.Waist;
    const hipsDiff = hipsInches - averages.Hips;
    const neckDiff = neckInches - averages.Neck;
    const lengthDiff = lengthInches - averages.Length;

    const getDiffText = (diff: number) => {
      const diffVal = isCm ? Math.round(diff * 2.54) : diff;
      const unitStr = isCm ? 'cm' : '"';
      if (diffVal > 0) return `+${diffVal}${unitStr}`;
      if (diffVal < 0) return `-${Math.abs(diffVal)}${unitStr}`;
      return 'avg';
    };

    const getDiffClass = (diff: number) => {
      if (diff > 0) return 'bg-[#E0F2FE] text-[#0284C7]';
      if (diff < 0) return 'bg-[#F3E8FF] text-[#7E22CE]';
      return 'bg-[#F3F4F6] text-[#6B7280]';
    };

    const getProgress = (diff: number) => {
      const base = 75;
      const calculated = base + (diff * 5);
      return Math.max(10, Math.min(100, calculated));
    };

    this.bodyProfile.measurements = [
      {
        label: 'Length',
        value: formatValue(lengthVal),
        diff: getDiffText(lengthDiff),
        diffClass: getDiffClass(lengthDiff),
        progress: getProgress(lengthDiff),
        color: '#8730FA'
      },
      {
        label: chestLabel,
        value: formatValue(chestVal),
        diff: getDiffText(chestDiff),
        diffClass: getDiffClass(chestDiff),
        progress: getProgress(chestDiff),
        color: '#4854FC'
      },
      {
        label: 'Waist',
        value: formatValue(waistVal),
        diff: getDiffText(waistDiff),
        diffClass: getDiffClass(waistDiff),
        progress: getProgress(waistDiff),
        color: '#8730FA'
      },
      {
        label: 'Hips',
        value: formatValue(hipsVal),
        diff: getDiffText(hipsDiff),
        diffClass: getDiffClass(hipsDiff),
        progress: getProgress(hipsDiff),
        color: '#9810FA'
      },
      {
        label: 'Neck',
        value: formatValue(neckVal),
        diff: getDiffText(neckDiff),
        diffClass: getDiffClass(neckDiff),
        progress: getProgress(neckDiff),
        color: '#4854FC'
      }
    ];
  }

  // Statistics Data
  statistics = [
    {
      title: 'Brand Tracked',
      value: '7',
      subtext: '12% from last month',
      subtextClass: 'text-[#00A63E]',
      iconType: 'box',
      iconBg: '#DBEAFE',
      iconColor: '#155DFC',
      trendUp: true
    },
    {
      title: 'Avg Confidence',
      value: '97%',
      subtext: 'Excellent Fit Score',
      subtextClass: 'text-[#4A5565]',
      iconType: 'trend',
      iconBg: '#DCFCE7',
      iconColor: '#00A63E',
      trendUp: false
    },
    {
      title: 'Profiles',
      value: '0',
      subtext: '',
      subtextClass: 'text-[#4A5565]',
      iconType: 'ruler',
      iconBg: '#FFEDD5',
      iconColor: '#EA580C',
      trendUp: false
    },
    {
      title: 'Recommendations',
      value: '62',
      subtext: '96% accurate',
      subtextClass: 'text-[#4A5565]',
      iconType: 'star',
      iconBg: '#DCFCE7',
      iconColor: '#00A63E',
      trendUp: false
    }
  ];

  // Latest Measurements Data
  latestScan = {
    userName: '',
    scanType: 'AI Body Scan',
    updatedText: '',
    statusBadge: '',
    measurements: [
      { label: 'Length', value: '--', confidence: '--' },
      { label: 'Chest', value: '--', confidence: '--' },
      { label: 'Waist', value: '--', confidence: '--' },
      { label: 'Hips', value: '--', confidence: '--' },
      { label: 'Neck', value: '--', confidence: '--' }
    ],
    footerText: ''
  };

  // Manual Measurements Data
  manualMeasurements: any[] = [
    { label: 'Length', value: '' },
    { label: 'Chest', value: '' },
    { label: 'Waist', value: '' },
    { label: 'Hips', value: '' },
    { label: 'Neck', value: '' }
  ];

  // Body Profile Data
  bodyProfile = {
    subtitle: 'Your measurements vs. avg US size M',
    measurements: [] as any[]
  };

  // Recent Recommendations Data
  recentRecommendations = [
    {
      brand: 'Nike',
      product: 'Dri-FIT T-Shirt',
      category: 'Athletic',
      time: '2 hours ago',
      size: 'Size L',
      confidence: '98%'
    },
    {
      brand: 'Levis',
      product: '501 Original Jeans',
      category: 'Casual',
      time: '5 hours ago',
      size: 'Size L',
      confidence: '96%'
    },
    {
      brand: 'Patagonia',
      product: 'Nano Puff Jacket',
      category: 'Outdoor',
      time: 'Yesterday',
      size: 'Size L',
      confidence: '97%'
    },
    {
      brand: 'Zara',
      product: 'Slim Fit Chinos',
      category: 'Formal',
      time: '2 days ago',
      size: 'Size L',
      confidence: '95%'
    },
    {
      brand: 'H&M',
      product: 'Crew Neck Sweater',
      category: 'Casual',
      time: '3 days ago',
      size: 'Size L',
      confidence: '94%'
    }
  ];

  // Brand Accuracy Data
  brandAccuracy = {
    title: 'Brand fit accuracy',
    subtitle: 'Based on your purchase history and returns',
    brands: [
      { initials: 'NI', name: 'Nike', fit: 'Athletic fit', size: 'L', score: 98, iconClasses: 'bg-[#E0E7FF] text-[#4F46E5]', scoreColorClass: 'text-[#4F46E5]', color: '#4854FC' },
      { initials: 'LE', name: 'Levis', fit: 'Slim fit', size: '32', score: 96, iconClasses: 'bg-[#DCFCE7] text-[#16A34A]', scoreColorClass: 'text-[#16A34A]', color: '#4854FC' },
      { initials: 'PA', name: 'Patagonia', fit: 'Regular fit', size: 'L', score: 97, iconClasses: 'bg-[#E0E7FF] text-[#4F46E5]', scoreColorClass: 'text-[#4F46E5]', color: '#4854FC' },
      { initials: 'ZA', name: 'Zara', fit: 'Slim fit', size: 'M', score: 94, iconClasses: 'bg-[#FFEDD5] text-[#EA580C]', scoreColorClass: 'text-[#EA580C]', color: '#4854FC' },
      { initials: 'H&M', name: 'H&M', fit: 'Regular fit', size: 'L', score: 91, iconClasses: 'bg-[#DCFCE7] text-[#16A34A]', scoreColorClass: 'text-[#16A34A]', color: '#4854FC' },
      { initials: 'UN', name: 'Uniqlo', fit: 'Regular fit', size: 'L', score: 95, iconClasses: 'bg-[#E0E7FF] text-[#4F46E5]', scoreColorClass: 'text-[#4F46E5]', color: '#4854FC' }
    ]
  };
}
