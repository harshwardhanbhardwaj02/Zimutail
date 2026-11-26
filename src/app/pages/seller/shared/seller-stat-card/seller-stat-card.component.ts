import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerIconComponent, SellerIconName } from '../seller-icon/seller-icon.component';

export type StatIconType = 'box' | 'check' | 'video' | 'ruler';

@Component({
  selector: 'app-seller-stat-card',
  standalone: true,
  imports: [CommonModule, SellerIconComponent],
  template: `
    <div class="bg-white rounded-[14px] border border-black/10 p-6 flex flex-col justify-between shadow-sm min-h-[142px] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(0,0,0,0.05)]">
      <!-- Top Row: Title, Number, and Icon Box -->
      <div class="flex items-center justify-between">
        <div class="flex flex-col">
          <span class="text-[14px] text-[#4A5565] font-normal leading-5">{{ title }}</span>
          <!-- Exact Figma Typography: fontSize 24px, fontWeight 400 (Regular), color #0A0A0A, lineHeight 32px -->
          <span class="text-[24px] font-normal text-[#0A0A0A] leading-8 mt-1">{{ value }}</span>
        </div>

        <!-- Icon Box (Figma: 48x48, rounded-[10px]) -->
        <div class="w-12 h-12 rounded-[10px] flex items-center justify-center shrink-0"
             [style.backgroundColor]="iconBgColor">
          @if (iconType === 'box') {
            <app-seller-icon name="box" [size]="24" [strokeWidth]="2" [customClass]="'shrink-0'" [style.color]="iconColor"></app-seller-icon>
          } @else if (iconType === 'check') {
            <app-seller-icon name="check-circle" [size]="24" [strokeWidth]="2" [customClass]="'shrink-0'" [style.color]="iconColor"></app-seller-icon>
          } @else if (iconType === 'video') {
            <app-seller-icon name="video" [size]="24" [strokeWidth]="2" [customClass]="'shrink-0'" [style.color]="iconColor"></app-seller-icon>
          } @else if (iconType === 'ruler') {
            <app-seller-icon name="ruler" [size]="24" [strokeWidth]="2" [customClass]="'shrink-0'" [style.color]="iconColor"></app-seller-icon>
          }
        </div>
      </div>

      <!-- Bottom Row: Trend or Subtext -->
      <div class="pt-4">
        @if (trend) {
          <!-- Exact Figma Trend Icon (16x16, stroke-width 1.33) -->
          <span class="inline-flex items-center gap-1.5 text-[14px] font-normal text-[#00A63E]">
            <app-seller-icon name="trending-up" [size]="16" [strokeWidth]="1.5" customClass="text-[#00A63E] shrink-0"></app-seller-icon>
            <span>{{ trend }}</span>
          </span>
        } @else {
          <span class="text-[14px] text-[#4A5565] font-normal leading-5">{{ subtext }}</span>
        }
      </div>
    </div>
  `
})
export class SellerStatCardComponent {
  @Input() title = '';
  @Input() value: string | number = '';
  @Input() subtext = '';
  @Input() trend?: string;
  @Input() iconType: StatIconType = 'box';
  @Input() iconBgColor = '#DBEAFE';
  @Input() iconColor = '#155DFC';
}
