import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SellerSizingService } from '../../services/seller-sizing.service';
import { MeasurementUnit, SizeRow } from '../../models/seller-sizing.models';
import { SellerIconComponent } from '../../../shared/seller-icon/seller-icon.component';
import { SellerButtonComponent } from '../../../shared/seller-button/seller-button.component';

@Component({
  selector: 'app-step2-size-chart',
  standalone: true,
  imports: [CommonModule, FormsModule, SellerIconComponent, SellerButtonComponent],
  templateUrl: './step2-size-chart.html'
})
export class Step2SizeChartComponent {
  readonly sizingService = inject(SellerSizingService);
  readonly sizeChart = this.sizingService.sizeChart;

  /**
   * Signal for custom measurement unit dropdown popover state
   */
  readonly isUnitDropdownOpen = signal(false);

  toggleUnitDropdown(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.isUnitDropdownOpen.update(open => !open);
  }

  selectUnit(unit: MeasurementUnit, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.setUnit(unit);
    this.isUnitDropdownOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isUnitDropdownOpen()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('.unit-dropdown-container')) {
      return;
    }
    this.isUnitDropdownOpen.set(false);
  }

  onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.isUnitDropdownOpen.set(true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.isUnitDropdownOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isUnitDropdownOpen.set(false);
  }

  /**
   * Dynamic label reflecting selected measurement unit per Figma (#541:5309)
   * When 'in' is selected -> 'inches'
   * When 'cm' is selected -> 'cm'
   */
  get unitDisplay(): string {
    return this.sizeChart().unit === 'cm' ? 'cm' : 'inches';
  }

  setUnit(unit: MeasurementUnit): void {
    this.sizingService.setSizeChartUnit(unit);
  }

  onBrandNameChange(brandName: string): void {
    this.sizingService.updateSizeChart({ brandName });
  }

  addRow(): void {
    const currentRows = this.sizeChart().rows;
    const newId = String(Date.now());
    const newRow: SizeRow = {
      id: newId,
      size: '',
      chest: '',
      waist: '',
      hips: '',
      length: ''
    };
    this.sizingService.updateSizeRows([...currentRows, newRow]);
  }

  removeRow(id: string): void {
    const filtered = this.sizeChart().rows.filter(r => r.id !== id);
    this.sizingService.updateSizeRows(filtered);
  }

  updateRow(id: string, field: keyof SizeRow, value: any): void {
    const updated = this.sizeChart().rows.map(row => {
      if (row.id === id) {
        return { ...row, [field]: value };
      }
      return row;
    });
    this.sizingService.updateSizeRows(updated);
  }

  downloadTemplate(): void {
    this.sizingService.downloadCsvTemplate();
    this.sizingService.showToast('Downloaded sizing_chart_template.csv', 'info');
  }

  readonly isDragging = signal(false);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.processCsvFile(file);
    }
  }

  onFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processCsvFile(input.files[0]);
      input.value = '';
    }
  }

  private processCsvFile(file: File): void {
    this.sizingService.updateSizeChart({ uploadedFileName: file.name });

    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      if (text) {
        const parsedRows = this.sizingService.parseCsvRows(text);
        if (parsedRows.length > 0) {
          this.sizingService.updateSizeRows(parsedRows);
          this.sizingService.showToast(`Imported ${parsedRows.length} sizes from ${file.name}`, 'success');
        }
      }
    };
    reader.readAsText(file);
  }
}
