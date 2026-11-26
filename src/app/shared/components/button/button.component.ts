import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.html'
})
export class ButtonComponent {
  @Input() variant: 'primary' | 'action' | 'outline' | 'outline-white' | 'white-on-gradient' | 'secondary' | 'error' | 'dashed' = 'primary';
  @Input() size: 'small' | 'medium' | 'large' | 'full' = 'medium';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() fullWidth = false;

  @Output() btnClick = new EventEmitter<MouseEvent>();

  get classes(): string {
    let base = 'inline-flex items-center justify-center gap-2 font-sans rounded-sm border border-solid border-transparent cursor-pointer transition-all duration-200 no-underline whitespace-nowrap select-none font-medium box-border';
    
    // Size
    if (this.size === 'small') base += ' py-2 px-4 text-sm';
    else if (this.size === 'medium') base += ' py-2.5 px-6 text-base';
    else if (this.size === 'large') base += ' py-3 px-8 text-lg';
    
    if (this.fullWidth || this.size === 'full') base += ' w-full flex';

    // State
    if (this.disabled || this.loading) base += ' opacity-60 cursor-not-allowed pointer-events-none';

    // Variant
    switch (this.variant) {
      case 'primary':
        base += ' bg-primary text-white border-primary hover:bg-primary-dark hover:border-primary-dark';
        break;
      case 'action':
        base += ' bg-blue text-white border-blue hover:bg-blue-hover hover:border-blue-hover';
        break;
      case 'outline':
        base += ' border-gray-300 text-gray-700 bg-white hover:border-gray-400 hover:bg-gray-50';
        break;
      case 'outline-white':
        base += ' border-[2px] border-white text-white bg-transparent hover:bg-white/10';
        break;
      case 'white-on-gradient':
        base += ' bg-white text-primary border-white hover:bg-gray-50 hover:border-gray-50';
        break;
      case 'secondary':
        base += ' bg-gradient-to-r from-primary to-primary-dark text-white hover:opacity-95';
        break;
      case 'error':
        base += ' bg-white text-error border-error hover:bg-red-50';
        break;
      case 'dashed':
        base += ' bg-white text-blue border-dashed border-blue hover:bg-blue-tint hover:border-solid';
        break;
    }

    return base;
  }

  onClick(event: MouseEvent): void {
    if (!this.disabled && !this.loading) {
      this.btnClick.emit(event);
    }
  }
}
