import { Component, signal, computed, HostListener, ElementRef, inject, OnDestroy } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SellerStatCardComponent } from '../shared/seller-stat-card/seller-stat-card.component';
import { SellerIconComponent, SellerBadgeComponent, SellerButtonComponent } from '../shared';
import { SellerSizingService } from '../sizing-fit-setup/services/seller-sizing.service';
import { SizingGuideRecord } from '../sizing-fit-setup/models/seller-sizing.models';

export interface MetricReview {
  initials: string;
  name: string;
  product: string;
  comment: string;
  type: 'AI' | 'Manual';
  timeAgo: string;
  stars: number;
}

export interface AccuracyBarCategory {
  category: string;
  ai: number | null;
  manual: number;
}

export interface HoveredChartBar {
  category: string;
  method: 'AI' | 'Manual';
  value: number;
  context: string;
  accentHex: string;
}

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    SellerStatCardComponent,
    SellerIconComponent,
    SellerBadgeComponent,
    SellerButtonComponent
  ],
  templateUrl: './seller-dashboard.html'
})
export class SellerDashboardComponent implements OnDestroy {
  private elementRef = inject(ElementRef);
  private document = inject(DOCUMENT);
  private router = inject(Router);
  readonly sizingService = inject(SellerSizingService);

  // Top reviews list
  reviews: MetricReview[] = [
    {
      initials: 'ET',
      name: 'Emily T',
      product: 'Classic Cotton T-Shirt',
      comment: 'The AI measurement was spot on! Fit perfectly',
      type: 'AI',
      timeAgo: '3 days ago',
      stars: 5
    },
    {
      initials: 'CM',
      name: 'Chris M',
      product: 'Slim Fit Denim Jeans',
      comment: 'The AI got my inseam exactly right — always',
      type: 'AI',
      timeAgo: '5 days ago',
      stars: 5
    },
    {
      initials: 'ML',
      name: 'Marcus L',
      product: 'Classic Cotton T-Shirt',
      comment: 'Good fit overall, shoulders were a tiny bit wide.',
      type: 'Manual',
      timeAgo: '1 week ago',
      stars: 5
    }
  ];

  // Interactive AI vs Manual Accuracy Chart Data & Hover State
  readonly accuracyChartData: AccuracyBarCategory[] = [
    { category: 'T-Shirt', ai: 96, manual: 84 },
    { category: 'Jeans', ai: 93, manual: 79 },
    { category: 'Sneakers', ai: null, manual: 82 }
  ];

  readonly hoveredChartBar = signal<HoveredChartBar | null>(null);
  readonly hoveredChartSeries = signal<'AI' | 'Manual' | null>(null);

  onChartBarEnter(item: AccuracyBarCategory, method: 'AI' | 'Manual'): void {
    if (method === 'AI' && item.ai !== null) {
      const diff = item.ai - item.manual;
      this.hoveredChartBar.set({
        category: item.category,
        method: 'AI',
        value: item.ai,
        context: `+${diff}% vs Manual (${item.manual}%)`,
        accentHex: '#AD46FF'
      });
    } else if (method === 'Manual') {
      const context =
        item.ai !== null
          ? `${item.manual - item.ai}% vs AI (${item.ai}%)`
          : 'Manual baseline · AI N/A';
      this.hoveredChartBar.set({
        category: item.category,
        method: 'Manual',
        value: item.manual,
        context,
        accentHex: '#3B82F6'
      });
    }
  }

  onChartBarLeave(): void {
    this.hoveredChartBar.set(null);
  }

  onLegendEnter(series: 'AI' | 'Manual'): void {
    this.hoveredChartSeries.set(series);
  }

  onLegendLeave(): void {
    this.hoveredChartSeries.set(null);
  }

  isBarDimmed(category: string, method: 'AI' | 'Manual'): boolean {
    const bar = this.hoveredChartBar();
    if (bar) {
      return !(bar.category === category && bar.method === method);
    }
    const series = this.hoveredChartSeries();
    if (series) {
      return series !== method;
    }
    return false;
  }

  // Persistent products from SellerSizingService (localStorage-backed)
  readonly products = this.sizingService.guides;
  readonly toastMessage = this.sizingService.toastMessage;

  // Reactive Search, Filters & Modals
  readonly searchQuery = signal('');
  readonly statusFilter = signal<'All' | 'Active' | 'Draft'>('All');
  readonly filterMenuOpen = signal(false);
  readonly activeRowMenuId = signal<string | null>(null);
  readonly rowMenuPosition = signal<{ top: number; right: number; placement: 'up' | 'down' } | null>(null);
  readonly previewGuide = signal<SizingGuideRecord | null>(null);
  readonly previewUnit = signal<'in' | 'cm'>('in');

  readonly previewRows = computed(() => {
    const guide = this.previewGuide();
    if (!guide) return [];
    const sourceUnit = guide.wizardState.sizeChart.unit;
    const targetUnit = this.previewUnit();
    return this.sizingService.convertSizeRows(guide.wizardState.sizeChart.rows, sourceUnit, targetUnit);
  });

  // Dynamic filtered products
  readonly filteredProducts = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const filter = this.statusFilter();

    return this.products().filter(prod => {
      const matchesStatus = filter === 'All' || prod.status === filter;
      const matchesQuery =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.brand.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q) ||
        prod.subcategory.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  });

  // Dynamic metrics from products
  readonly totalProductsCount = computed(() => this.products().length);
  readonly activeProductsCount = computed(() => this.products().filter(p => p.status === 'Active').length);
  readonly draftProductsCount = computed(() => this.products().filter(p => p.status === 'Draft').length);
  readonly aiEnabledCount = computed(() => this.products().filter(p => p.features.ai).length);
  readonly avgSizesCount = computed(() => {
    const list = this.products();
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, p) => acc + (p.sizesCount || 0), 0);
    return Math.round(sum / list.length);
  });

  createNewGuide(): void {
    this.sizingService.startNewGuide();
  }

  downloadTemplate(): void {
    this.sizingService.downloadCsvTemplate();
    this.sizingService.showToast('Downloaded sizing_chart_template.csv', 'info');
  }

  onCsvUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      const parsedRows = text ? this.sizingService.parseCsvRows(text) : [];
      this.sizingService.reset();
      this.sizingService.updateSizeChart({
        uploadedFileName: file.name,
        rows: parsedRows
      });
      this.sizingService.goToStep(2);
      this.sizingService.showToast(
        parsedRows.length > 0
          ? `Imported ${parsedRows.length} sizes from ${file.name}`
          : `Uploaded ${file.name}`,
        'success'
      );
      this.router.navigate(['/seller/sizing-setup']);
    };
    reader.readAsText(file);
    input.value = '';
  }

  editGuide(id: string): void {
    this.closeRowMenu();
    this.sizingService.editGuide(id);
  }

  viewPublicGuide(prod: SizingGuideRecord): void {
    this.closeRowMenu();
    this.previewUnit.set(prod.wizardState.sizeChart.unit);
    this.previewGuide.set(prod);
    this.lockBodyScroll(true);
  }

  setPreviewUnit(unit: 'in' | 'cm'): void {
    this.previewUnit.set(unit);
  }

  closePreviewGuide(): void {
    this.previewGuide.set(null);
    this.lockBodyScroll(false);
  }

  ngOnDestroy(): void {
    this.lockBodyScroll(false);
  }

  private lockBodyScroll(lock: boolean): void {
    this.document.body.style.overflow = lock ? 'hidden' : '';
  }

  duplicateGuide(id: string): void {
    this.closeRowMenu();
    this.sizingService.duplicateGuide(id);
  }

  activateGuide(id: string): void {
    this.closeRowMenu();
    const activated = this.sizingService.activateGuide(id);
    if (activated || this.previewGuide()?.id === id) {
      this.closePreviewGuide();
    }
  }

  deactivateGuide(id: string): void {
    this.closeRowMenu();
    this.sizingService.deactivateGuide(id);
    if (this.previewGuide()?.id === id) {
      this.closePreviewGuide();
    }
  }

  deleteGuide(id: string): void {
    this.closeRowMenu();
    this.sizingService.deleteGuide(id);
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  toggleFilterMenu(): void {
    this.filterMenuOpen.update(v => !v);
  }

  setStatusFilter(status: 'All' | 'Active' | 'Draft'): void {
    this.statusFilter.set(status);
    this.filterMenuOpen.set(false);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.statusFilter.set('All');
  }

  toggleRowMenu(id: string, event: MouseEvent): void {
    event.stopPropagation();
    if (this.activeRowMenuId() === id) {
      this.closeRowMenu();
      return;
    }

    const trigger = event.currentTarget as HTMLElement | null;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const estimatedMenuHeight = 185;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight;

      this.rowMenuPosition.set({
        top: openUp ? rect.top - 6 : rect.bottom + 6,
        right: Math.max(12, window.innerWidth - rect.right),
        placement: openUp ? 'up' : 'down'
      });
    }

    this.activeRowMenuId.set(id);
  }

  closeRowMenu(): void {
    this.activeRowMenuId.set(null);
    this.rowMenuPosition.set(null);
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onViewportChange(): void {
    if (this.activeRowMenuId()) {
      this.closeRowMenu();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    this.closeRowMenu();
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.filterMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.filterMenuOpen.set(false);
    this.activeRowMenuId.set(null);
    this.closePreviewGuide();
  }
}
