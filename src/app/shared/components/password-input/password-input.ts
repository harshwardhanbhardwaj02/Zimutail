import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';

@Component({
  selector: 'app-password-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './password-input.html',
  host: { class: 'block w-full' }
})
export class PasswordInputComponent {
  @Input() control: any;
  @Input() placeholder: string = 'Password';
  @Input() id: string = 'password';
  @Input() hasExternalError: boolean = false;

  showPassword = false;

  get formControl(): FormControl {
    return this.control as FormControl;
  }
}
