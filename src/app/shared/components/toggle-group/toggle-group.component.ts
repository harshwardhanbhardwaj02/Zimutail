import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface ToggleOption {
  label: string;
  value: string;
  /** Optional accessible description */
  ariaLabel?: string;
}

@Component({
  selector: 'app-toggle-group',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toggle-group.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ToggleGroupComponent),
      multi: true,
    },
  ],
})
export class ToggleGroupComponent implements ControlValueAccessor {
  /** Options to render as toggle chips */
  @Input() options: ToggleOption[] = [];
  /** Visual size: 'sm' | 'md' */
  @Input() size: 'sm' | 'md' = 'md';
  /** Whether the entire group is disabled */
  @Input() disabled = false;
  /** Accessible group label (for screen readers) */
  @Input() groupLabel = '';

  /** Emits the selected value on change */
  @Output() selectionChange = new EventEmitter<string>();

  selectedValue = '';

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string): void {
    this.selectedValue = val ?? '';
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  select(value: string): void {
    if (this.disabled) return;
    this.selectedValue = value;
    this.onChange(value);
    this.onTouched();
    this.selectionChange.emit(value);
  }

  isSelected(value: string): boolean {
    return this.selectedValue === value;
  }
}
