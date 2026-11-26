import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerIconComponent, SellerIconName } from '../../../shared/seller-icon/seller-icon.component';

@Component({
  selector: 'app-sizing-option-card',
  standalone: true,
  imports: [CommonModule, SellerIconComponent],
  templateUrl: './sizing-option-card.html'
})
export class SizingOptionCardComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() icon?: SellerIconName;
  @Input() selected = false;
  @Input() showRadio = false;
  @Input() value: any;
  @Output() select = new EventEmitter<any>();

  onCardClick(): void {
    this.select.emit(this.value);
  }
}

