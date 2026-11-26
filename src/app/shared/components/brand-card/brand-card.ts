import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BrandData {
  initials: string;
  iconClasses: string;
  name: string;
  fit: string;
  size: string;
  score: number;
  scoreColorClass: string;
  color: string;
}

@Component({
  selector: 'app-brand-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './brand-card.html',
  host: { class: 'block w-full' }
})
export class BrandCardComponent {
  @Input() brand!: BrandData;
}
