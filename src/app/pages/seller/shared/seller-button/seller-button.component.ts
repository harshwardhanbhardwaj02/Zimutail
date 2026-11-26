import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerIconComponent, SellerIconName } from '../seller-icon/seller-icon.component';

export type ButtonVariant =
  | 'primary'
  | 'inverse'
  | 'success'
  | 'hero-white'
  | 'outline'
  | 'outline-brand'
  | 'outline-ai'
  | 'subtle-brand'
  | 'ghost'
  | 'link';

export type ButtonSize = 'sm' | 'md';

@Component({
  selector: 'app-seller-button',
  standalone: true,
  imports: [CommonModule, SellerIconComponent],
  template: `
    <button
      [type]="type"
      [disabled]="disabled"
      (click)="onClick($event)"
      class="group inline-flex items-center justify-center font-medium font-roboto transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      [ngClass]="[getSizeClasses(), getVariantClasses(), customClass]"
    >
      @if (icon && iconPosition === 'left') {
        <app-seller-icon
          [name]="icon"
          [size]="getIconSize()"
          [strokeWidth]="iconStrokeWidth"
          [customClass]="'shrink-0 transition-transform duration-200 ' + (icon === 'arrow-left' ? 'group-hover:-translate-x-0.5 ' : '') + (hasContent ? 'mr-1.5' : '')"
        ></app-seller-icon>
      }

      <span class="inline-flex items-center"><ng-content></ng-content></span>

      @if (icon && iconPosition === 'right') {
        <app-seller-icon
          [name]="icon"
          [size]="getIconSize()"
          [strokeWidth]="iconStrokeWidth"
          [customClass]="'shrink-0 transition-transform duration-200 ' + (icon === 'arrow-right' ? 'group-hover:translate-x-0.5 ' : '') + (hasContent ? 'ml-1.5' : '')"
        ></app-seller-icon>
      }
    </button>
  `
})
export class SellerButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled = false;
  @Input() icon?: SellerIconName;
  @Input() iconPosition: 'left' | 'right' = 'left';
  @Input() iconStrokeWidth = 2;
  @Input() customClass = '';
  @Input() hasContent = true;

  @Output() btnClick = new EventEmitter<MouseEvent>();

  onClick(event: MouseEvent): void {
    if (!this.disabled) {
      this.btnClick.emit(event);
    }
  }

  getIconSize(): number {
    return this.size === 'sm' ? 14 : 16;
  }

  getSizeClasses(): string {
    if (this.variant === 'link') return 'p-0 text-[14px] leading-5';
    return this.size === 'sm'
      ? 'h-8 px-3 text-[13px] rounded-[8px] gap-1.5'
      : 'h-10 px-4 text-[14px] rounded-[8px] gap-2';
  }

  getVariantClasses(): string {
    switch (this.variant) {
      case 'primary':
        return 'bg-[#2563EB] text-white hover:bg-blue-700 hover:-translate-y-[1px] hover:shadow-md disabled:hover:translate-y-0 disabled:hover:shadow-none shadow-sm border border-transparent active:scale-[0.99]';
      case 'inverse':
        return 'bg-[#111827] text-white hover:bg-[#1F2937] hover:-translate-y-[1px] hover:shadow-md disabled:hover:translate-y-0 disabled:hover:shadow-none shadow-sm border border-transparent active:scale-[0.99]';
      case 'success':
        return 'bg-[#15803D] text-white hover:bg-[#166534] hover:-translate-y-[1px] hover:shadow-md disabled:hover:translate-y-0 disabled:hover:shadow-none shadow-sm border border-transparent active:scale-[0.99]';
      case 'hero-white':
        return 'bg-white text-[#155DFC] hover:bg-gray-50 hover:-translate-y-[2px] hover:shadow-md disabled:hover:translate-y-0 disabled:hover:shadow-none shadow-sm border border-transparent active:scale-[0.99]';
      case 'outline':
        return 'bg-white text-[#0A0A0A] border border-black/10 hover:bg-gray-50 hover:shadow-xs disabled:hover:shadow-none shadow-sm active:scale-[0.99]';
      case 'outline-brand':
        return 'bg-white text-[#155DFC] border border-[#BEDBFF] hover:bg-blue-50/50 hover:shadow-xs disabled:hover:shadow-none shadow-sm active:scale-[0.99]';
      case 'outline-ai':
        return 'bg-white text-[#9810FA] border border-[#E9D5FF] hover:bg-purple-50/50 hover:shadow-xs disabled:hover:shadow-none shadow-sm active:scale-[0.99]';
      case 'subtle-brand':
        return 'bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100 hover:shadow-xs disabled:hover:shadow-none border border-[#BEDBFF] active:scale-[0.99]';
      case 'ghost':
        return 'bg-transparent text-[#4B5563] hover:text-[#0A0A0A] hover:bg-gray-100 border border-transparent';
      case 'link':
        return 'bg-transparent text-[#2563EB] hover:underline border-0 shadow-none';
      default:
        return 'bg-white text-gray-800 border border-gray-300';
    }
  }
}

