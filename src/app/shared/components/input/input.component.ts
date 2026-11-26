import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './input.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent implements ControlValueAccessor {
  /** HTML input type or select dropdown */
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'select' = 'text';
  /** Visible label */
  @Input() label = '';
  /** Placeholder string */
  @Input() placeholder = '';
  /** Unique id for label association */
  @Input() inputId = '';
  /** Whether the field is disabled */
  @Input() disabled = false;
  /** Error message to display below the input */
  @Input() errorMessage = '';
  /** Helper / hint text below the input */
  @Input() hint = '';
  /** Show error styling */
  @Input() hasError = false;
  /** Prefix icon SVG path or emoji (optional) */
  @Input() prefixIcon = '';
  /** Suffix icon SVG path or emoji (optional) */
  @Input() suffixIcon = '';

  /** Emitted on every value change */
  @Output() valueChange = new EventEmitter<string>();
  /** Emitted on focus */
  @Output() focused = new EventEmitter<FocusEvent>();
  /** Emitted on blur */
  @Output() blurred = new EventEmitter<FocusEvent>();

  value = '';
  isTouched = false;
  isFocused = false;

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string): void {
    this.value = val ?? '';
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

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.value = input.value;
    this.onChange(this.value);
    this.valueChange.emit(this.value);
  }

  onFocus(event: FocusEvent): void {
    this.isFocused = true;
    this.focused.emit(event);
  }

  onBlur(event: FocusEvent): void {
    this.isFocused = false;
    this.isTouched = true;
    this.onTouched();
    this.blurred.emit(event);
  }
}
