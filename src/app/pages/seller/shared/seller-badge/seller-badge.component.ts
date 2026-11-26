import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerIconComponent, SellerIconName } from '../seller-icon/seller-icon.component';

export type BadgeTone = 'success' | 'neutral' | 'ai' | 'ai-off' | 'manual' | 'manual-off';
export type BadgeShape = 'rounded' | 'pill';

@Component({
  selector: 'app-seller-badge',
  standalone: true,
  imports: [CommonModule, SellerIconComponent],
  template: `
    <span
      class="inline-flex items-center gap-1 font-medium transition-colors select-none"
      [ngClass]="[getShapeClasses(), getToneClasses()]"
    >
      @if (icon) {
        <app-seller-icon
          [name]="icon"
          [size]="iconSize"
          [strokeWidth]="iconStrokeWidth"
          customClass="shrink-0"
        ></app-seller-icon>
      }
      <span><ng-content></ng-content></span>
    </span>
  `
})
export class SellerBadgeComponent {
  @Input() tone: BadgeTone = 'neutral';
  @Input() shape: BadgeShape = 'rounded';
  @Input() icon?: SellerIconName;
  @Input() iconSize: number = 12;
  @Input() iconStrokeWidth: number = 2;

  getShapeClasses(): string {
    return this.shape === 'pill'
      ? 'rounded-full px-2.5 py-0.5 text-[11px]'
      : 'rounded-[8px] px-2 py-0.5 text-[12px] border';
  }

  getToneClasses(): string {
    switch (this.tone) {
      case 'success':
        return 'bg-[#DCFCE7] text-[#008236] border-transparent';
      case 'neutral':
        return 'bg-[#F9FAFB] text-[#4A5565] border-[#E5E7EB]';
      case 'ai':
        return 'bg-[#FAF5FF] text-[#9810FA] border-[#E9D5FF]';
      case 'ai-off':
        return 'bg-[#F3F4F6] text-[#99A1AF] border-[#E5E7EB]';
      case 'manual':
        return 'bg-[#EFF6FF] text-[#2563EB] border-[#BEDBFF]';
      case 'manual-off':
        return 'bg-[#F3F4F6] text-[#99A1AF] border-[#E5E7EB]';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  }
}

