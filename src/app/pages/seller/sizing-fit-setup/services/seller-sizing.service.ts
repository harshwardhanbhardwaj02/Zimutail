import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import {
  SizingFitSetupState,
  INITIAL_SIZING_FIT_SETUP_STATE,
  INITIAL_SIZING_GUIDES,
  SizingGuideRecord,
  ProductTypeState,
  SizeChartState,
  SizeRow,
  FitGuideState,
  ProductCategory,
  MeasurementUnit,
  WIZARD_STEPS
} from '../models/seller-sizing.models';

export interface SellerToast {
  text: string;
  tone: 'success' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class SellerSizingService {
  private readonly STORAGE_KEY = 'zimutail_seller_sizing_state';
  private readonly GUIDES_STORAGE_KEY = 'zimutail_seller_sizing_guides';
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private skipAutoSaveOnDestroy = false;

  // Master reactive state signals
  private state = signal<SizingFitSetupState>(this.loadInitialState());
  private guidesState = signal<SizingGuideRecord[]>(this.loadInitialGuides());
  readonly toastMessage = signal<SellerToast | null>(null);

  // Public computed readers for components
  readonly currentStep = computed(() => this.state().currentStep);
  readonly productType = computed(() => this.state().productType);
  readonly sizeChart = computed(() => this.state().sizeChart);
  readonly fitGuide = computed(() => this.state().fitGuide);
  readonly editingId = computed(() => this.state().editingId);
  readonly guides = computed(() => this.guidesState());
  readonly steps = WIZARD_STEPS;

  readonly isFirstStep = computed(() => this.currentStep() === 1);
  readonly isLastStep = computed(() => this.currentStep() === WIZARD_STEPS.length);

  constructor(private router: Router) {}

  showToast(text: string, tone: 'success' | 'info' = 'success'): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastMessage.set({ text, tone });
    this.toastTimer = setTimeout(() => {
      this.toastMessage.set(null);
      this.toastTimer = null;
    }, 3200);
  }

  dismissToast(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toastMessage.set(null);
  }

  hasMeaningfulDraftContent(): boolean {
    const s = this.state();
    return Boolean(
      s.productType.productName?.trim() ||
      s.productType.sku?.trim() ||
      s.sizeChart.rows.length > 0
    );
  }

  /**
   * Start a fresh sizing guide in the wizard
   */
  startNewGuide(): void {
    this.skipAutoSaveOnDestroy = false;
    this.reset();
    this.router.navigate(['/seller/sizing-setup']);
  }

  /**
   * Load an existing guide (Active or Draft) into the wizard for editing
   */
  editGuide(id: string, overrideStep?: number): void {
    const guide = this.guidesState().find(g => g.id === id);
    if (!guide) {
      this.startNewGuide();
      return;
    }

    this.skipAutoSaveOnDestroy = false;
    const cloned = structuredClone(guide.wizardState);
    const targetStep =
      overrideStep ??
      (guide.status === 'Draft' ? guide.resumeStep ?? 1 : 1);

    this.state.set({
      editingId: guide.id,
      currentStep: Math.min(Math.max(targetStep, 1), WIZARD_STEPS.length),
      productType: cloned.productType,
      sizeChart: cloned.sizeChart,
      fitGuide: cloned.fitGuide,
      isDraft: guide.status === 'Draft',
      isPublished: guide.status === 'Active'
    });
    this.persist();
    this.router.navigate(['/seller/sizing-setup']);
  }

  /**
   * Navigate to a specific wizard step (1-4) and auto-checkpoint Draft if meaningful
   */
  goToStep(step: number): void {
    if (step >= 1 && step <= WIZARD_STEPS.length) {
      this.state.update(s => ({ ...s, currentStep: step }));
      this.checkpointDraftIfNeeded(step);
      this.persist();
    }
  }

  /**
   * Advance to next step
   */
  nextStep(): void {
    const next = this.currentStep() + 1;
    if (next <= WIZARD_STEPS.length) {
      this.goToStep(next);
    }
  }

  /**
   * Return to previous step
   */
  prevStep(): void {
    const prev = this.currentStep() - 1;
    if (prev >= 1) {
      this.goToStep(prev);
    }
  }

  /**
   * Update Step 1 Product Type state
   */
  updateProductType(patch: Partial<ProductTypeState>): void {
    this.state.update(s => ({
      ...s,
      productType: { ...s.productType, ...patch }
    }));
    this.persist();
  }

  /**
   * Update Step 2 Size Chart state
   */
  updateSizeChart(patch: Partial<SizeChartState>): void {
    this.state.update(s => ({
      ...s,
      sizeChart: { ...s.sizeChart, ...patch }
    }));
    this.persist();
  }

  /**
   * Switch measurement unit and convert existing size row values (1 in = 2.54 cm)
   */
  setSizeChartUnit(targetUnit: MeasurementUnit): void {
    const current = this.sizeChart();
    if (current.unit === targetUnit) return;

    const convertedRows = this.convertSizeRows(current.rows, current.unit, targetUnit);
    this.state.update(s => ({
      ...s,
      sizeChart: {
        ...s.sizeChart,
        unit: targetUnit,
        rows: convertedRows
      }
    }));
    this.persist();

    if (convertedRows.length > 0) {
      const label = targetUnit === 'cm' ? 'Centimeters (cm)' : 'Inches (in)';
      this.showToast(`Converted measurements to ${label}`, 'info');
    }
  }

  convertSizeRows(rows: SizeRow[], from: MeasurementUnit, to: MeasurementUnit): SizeRow[] {
    if (from === to) return rows;
    return rows.map(row => ({
      ...row,
      chest: this.convertMeasurementValue(row.chest, from, to),
      waist: this.convertMeasurementValue(row.waist, from, to),
      hips: this.convertMeasurementValue(row.hips, from, to),
      length: this.convertMeasurementValue(row.length, from, to)
    }));
  }

  convertMeasurementValue(value: number | string, from: MeasurementUnit, to: MeasurementUnit): string {
    const raw = String(value ?? '').trim();
    if (!raw || raw === '-' || from === to) return raw;

    const factor = from === 'in' && to === 'cm' ? 2.54 : 1 / 2.54;

    // Supports single numbers ("28.5") and ranges ("32-34", "81 - 86"), rounded to whole numbers
    return raw.replace(/\d+(?:\.\d+)?/g, match => {
      const num = parseFloat(match);
      if (Number.isNaN(num)) return match;
      return String(Math.round(num * factor));
    });
  }

  /**
   * Update matrix rows in Step 2
   */
  updateSizeRows(rows: SizeRow[]): void {
    this.state.update(s => ({
      ...s,
      sizeChart: { ...s.sizeChart, rows }
    }));
    this.persist();
  }

  /**
   * Update Step 3 Fit Guide & AI state
   */
  updateFitGuide(patch: Partial<FitGuideState>): void {
    this.state.update(s => ({
      ...s,
      fitGuide: { ...s.fitGuide, ...patch }
    }));
    this.persist();
  }

  /**
   * Save current wizard progress as draft and persist into the guides list
   */
  saveDraft(): void {
    const saved = this.upsertGuideFromWizard('Draft', this.currentStep());
    this.state.update(s => ({ ...s, editingId: saved.id, isDraft: true }));
    this.persist();
    this.showToast(`Draft saved for "${saved.name}"`, 'info');
  }

  /**
   * Save meaningful progress as Draft when clicking Cancel, then return to Dashboard
   */
  saveDraftAndExit(): void {
    this.skipAutoSaveOnDestroy = true;
    if (this.hasMeaningfulDraftContent() && !this.state().isPublished) {
      const saved = this.upsertGuideFromWizard('Draft', this.currentStep());
      this.reset();
      this.showToast(`Saved "${saved.name}" to Drafts`, 'info');
    } else {
      this.reset();
    }
    this.router.navigate(['/seller/dashboard']);
  }

  /**
   * Auto-save meaningful unfinished work when leaving the wizard via navbar/back navigation
   */
  autoSaveDraftOnLeave(): void {
    if (this.skipAutoSaveOnDestroy) {
      this.skipAutoSaveOnDestroy = false;
      return;
    }
    if (this.hasMeaningfulDraftContent() && !this.state().isPublished) {
      const saved = this.upsertGuideFromWizard('Draft', this.currentStep());
      this.reset();
      this.showToast(`Saved "${saved.name}" to Drafts`, 'info');
    }
  }

  /**
   * Finalize, publish sizing guide to localStorage, reset active wizard, and redirect to dashboard
   */
  publishGuide(): void {
    this.skipAutoSaveOnDestroy = true;
    const saved = this.upsertGuideFromWizard('Active');
    this.reset();
    this.showToast(`"${saved.name}" published successfully!`, 'success');
    this.router.navigate(['/seller/dashboard']);
  }

  /**
   * Quickly activate a Draft guide after verifying it has required product details & size rows
   */
  activateGuide(id: string): boolean {
    const guide = this.guidesState().find(g => g.id === id);
    if (!guide) return false;

    const pt = guide.wizardState.productType;
    if (!pt.productName?.trim() || !pt.sku?.trim() || !pt.category) {
      this.showToast('Complete Product Name and SKU before activating', 'info');
      this.editGuide(id, 1);
      return false;
    }

    if (guide.wizardState.sizeChart.rows.length === 0) {
      this.showToast('Add at least 1 size row before activating', 'info');
      this.editGuide(id, 2);
      return false;
    }

    const now = Date.now();
    this.guidesState.update(list =>
      list.map(g =>
        g.id === id
          ? {
              ...g,
              status: 'Active',
              resumeStep: undefined,
              updatedAt: now,
              updatedTime: 'Just now'
            }
          : g
      )
    );
    this.persistGuides();
    this.showToast(`"${guide.name}" is now Active`, 'success');
    return true;
  }

  /**
   * Move an Active guide back to Draft status in 1 click
   */
  deactivateGuide(id: string): void {
    const guide = this.guidesState().find(g => g.id === id);
    if (!guide) return;

    const now = Date.now();
    this.guidesState.update(list =>
      list.map(g =>
        g.id === id
          ? {
              ...g,
              status: 'Draft',
              resumeStep: 4,
              updatedAt: now,
              updatedTime: 'Just now'
            }
          : g
      )
    );
    this.persistGuides();
    this.showToast(`Moved "${guide.name}" to Draft`, 'info');
  }

  /**
   * Duplicate an existing sizing guide
   */
  duplicateGuide(id: string): void {
    const source = this.guidesState().find(g => g.id === id);
    if (!source) return;

    const newId = String(Date.now());
    const clonedWizard = structuredClone(source.wizardState);
    clonedWizard.productType.productName = `${source.name} (Copy)`;
    clonedWizard.productType.sku = `${source.sku}-COPY`;

    const copy: SizingGuideRecord = {
      ...structuredClone(source),
      id: newId,
      name: `${source.name} (Copy)`,
      sku: `${source.sku}-COPY`,
      status: 'Draft',
      resumeStep: 1,
      updatedAt: Date.now(),
      updatedTime: 'Just now',
      wizardState: clonedWizard
    };

    this.guidesState.update(list => [copy, ...list]);
    this.persistGuides();
    this.showToast(`Duplicated "${source.name}" as draft`, 'info');
  }

  /**
   * Delete a sizing guide from the list and localStorage
   */
  deleteGuide(id: string): void {
    const target = this.guidesState().find(g => g.id === id);
    this.guidesState.update(list => list.filter(g => g.id !== id));
    this.persistGuides();
    if (this.state().editingId === id) {
      this.reset();
    }
    if (target) {
      this.showToast(`Deleted "${target.name}"`, 'info');
    }
  }

  /**
   * Download sample sizing chart CSV template
   */
  downloadCsvTemplate(): void {
    const csvContent =
      'data:text/csv;charset=utf-8,Size,Chest,Waist,Hips,Length\nXS,32-34,26-28,34-36,28\nS,34-36,28-30,36-38,28.5\nM,38-40,32-34,40-42,29\nL,42-44,36-38,44-46,29.5\nXL,46-48,40-42,48-50,30';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'sizing_chart_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Parse CSV text into SizeRow[]
   */
  parseCsvRows(text: string): SizeRow[] {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) return [];

    const parsedRows: SizeRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim());
      if (cols.length >= 2) {
        parsedRows.push({
          id: `${Date.now()}-${i}`,
          size: cols[0] || `Size ${i}`,
          chest: cols[1] ?? '',
          waist: cols[2] ?? '',
          hips: cols[3] ?? '',
          length: cols[4] ?? ''
        });
      }
    }
    return parsedRows;
  }

  /**
   * Reset active wizard state to defaults
   */
  reset(): void {
    this.state.set(structuredClone(INITIAL_SIZING_FIT_SETUP_STATE));
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch {
      // Ignore storage errors in non-browser envs
    }
  }

  private checkpointDraftIfNeeded(resumeStep: number): void {
    const current = this.state();
    if (!this.hasMeaningfulDraftContent() || current.isPublished) {
      return;
    }
    const saved = this.upsertGuideFromWizard('Draft', resumeStep);
    if (current.editingId !== saved.id) {
      this.state.update(s => ({ ...s, editingId: saved.id, isDraft: true }));
    }
  }

  private upsertGuideFromWizard(status: 'Active' | 'Draft', resumeStep?: number): SizingGuideRecord {
    const current = this.state();
    const pt = current.productType;
    const sc = current.sizeChart;
    const fg = current.fitGuide;

    const existingIndex = current.editingId
      ? this.guidesState().findIndex(g => g.id === current.editingId)
      : -1;
    const existing = existingIndex >= 0 ? this.guidesState()[existingIndex] : undefined;

    const id = existing?.id || String(Date.now());
    const fitLabel = fg.fitType
      ? fg.fitType.charAt(0).toUpperCase() + fg.fitType.slice(1) + ' Fit'
      : 'Regular Fit';

    const record: SizingGuideRecord = {
      id,
      name: pt.productName?.trim() || 'Untitled Product',
      brand: sc.brandName?.trim() || existing?.brand || 'Custom Brand',
      sku: pt.sku?.trim() || `SKU-${id.slice(-4)}`,
      category: pt.productType || 'Apparel',
      subcategory: pt.subcategory || pt.category || 'General',
      colors: existing?.colors || [
        { name: 'Black', hex: '#111827' },
        { name: 'White', hex: '#FFFFFF', border: true }
      ],
      sizesCount: sc.rows.length,
      fitType: fitLabel,
      features: {
        ai: fg.aiVideoEnabled,
        manual: sc.rows.length > 0
      },
      status,
      resumeStep: status === 'Draft' ? resumeStep ?? current.currentStep : undefined,
      updatedAt: Date.now(),
      updatedTime: 'Just now',
      imageUrl: existing?.imageUrl || this.getImageForProductType(pt.productType),
      wizardState: {
        productType: structuredClone(pt),
        sizeChart: structuredClone(sc),
        fitGuide: structuredClone(fg)
      }
    };

    if (existingIndex >= 0) {
      this.guidesState.update(list => {
        const next = [...list];
        next[existingIndex] = record;
        return next;
      });
    } else {
      this.guidesState.update(list => [record, ...list]);
    }

    this.persistGuides();
    return record;
  }

  private getImageForProductType(type: ProductCategory): string {
    switch (type) {
      case 'Footwear':
        return '/assets/seller/product-sneakers.png';
      case 'Accessories':
        return '/assets/seller/product-bag.png';
      default:
        return '/assets/seller/product-tshirt.png';
    }
  }

  private formatRelativeTime(timestamp: number): string {
    const diffMs = Math.max(0, Date.now() - timestamp);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    const diffWeeks = Math.floor(diffDays / 7);
    return diffWeeks === 1 ? '1 week ago' : `${diffWeeks} weeks ago`;
  }

  private persist(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state()));
    } catch {
      // Ignore storage errors in non-browser envs
    }
  }

  private persistGuides(): void {
    try {
      localStorage.setItem(this.GUIDES_STORAGE_KEY, JSON.stringify(this.guidesState()));
    } catch {
      // Ignore storage errors in non-browser envs
    }
  }

  private loadInitialState(): SizingFitSetupState {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback on defaults
    }
    return structuredClone(INITIAL_SIZING_FIT_SETUP_STATE);
  }

  private loadInitialGuides(): SizingGuideRecord[] {
    try {
      const saved = localStorage.getItem(this.GUIDES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SizingGuideRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(g => ({
            ...g,
            updatedTime: g.updatedAt ? this.formatRelativeTime(g.updatedAt) : g.updatedTime
          }));
        }
      }
    } catch {
      // Fallback to seed data
    }
    return structuredClone(INITIAL_SIZING_GUIDES);
  }
}
