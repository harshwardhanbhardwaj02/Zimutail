import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-unit-toggle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './unit-toggle.html',
  host: { class: 'block' }
})
export class UnitToggleComponent {
  @Input() selectedUnit: 'cm' | 'inch' = 'cm';
  @Output() unitChange = new EventEmitter<'cm' | 'inch'>();

  setUnit(unit: 'cm' | 'inch') {
    this.unitChange.emit(unit);
  }
}
