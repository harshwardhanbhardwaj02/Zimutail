import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { ChangePasswordModalComponent } from './change-password-modal.component';
import { AuthService } from '../../../core/services/auth.service';
import { of, throwError } from 'rxjs';

describe('ChangePasswordModalComponent', () => {
  let component: ChangePasswordModalComponent;
  let fixture: ComponentFixture<ChangePasswordModalComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<ChangePasswordModalComponent>>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('AuthService', ['changePassword', 'forgotPassword', 'currentUser']);
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [ChangePasswordModalComponent, HttpClientTestingModule],
      providers: [
        { provide: AuthService, useValue: spy },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MatDialog, useValue: dialogSpy }
      ]
    }).compileComponents();

    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    fixture = TestBed.createComponent(ChangePasswordModalComponent);
    component = fixture.componentInstance;
    (component as any).dialog = dialogSpy;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate required fields', () => {
    component.oldPassword = '';
    component.onSubmitChangePassword();
    expect(component.errorMessage).toBe('Current password is required.');

    component.oldPassword = 'OldPassword123!';
    component.newPassword = '';
    component.onSubmitChangePassword();
    expect(component.errorMessage).toBe('New password is required.');

    component.newPassword = 'short';
    component.onSubmitChangePassword();
    expect(component.errorMessage).toBe('New password must be at least 8 characters long.');

    component.newPassword = 'NewPassword123!';
    component.confirmPassword = '';
    component.onSubmitChangePassword();
    expect(component.errorMessage).toBe('Please confirm your new password.');

    component.confirmPassword = 'DifferentPassword123!';
    component.onSubmitChangePassword();
    expect(component.errorMessage).toBe('New password and confirm password do not match.');

    component.confirmPassword = 'OldPassword123!';
    component.newPassword = 'OldPassword123!';
    component.onSubmitChangePassword();
    expect(component.errorMessage).toBe('New password must be different from current password.');
  });

  it('should call authService.changePassword with correct payload on valid submission', () => {
    authServiceSpy.changePassword.and.returnValue(of('Password changed successfully'));

    component.oldPassword = 'CurrentPassword123!';
    component.newPassword = 'NewSecretPassword123!';
    component.confirmPassword = 'NewSecretPassword123!';

    component.onSubmitChangePassword();

    expect(authServiceSpy.changePassword).toHaveBeenCalledWith({
      oldPassword: 'CurrentPassword123!',
      newPassword: 'NewSecretPassword123!',
      confirmNewPassword: 'NewSecretPassword123!'
    });
    expect(component.isSuccess).toBeTrue();
  });

  it('should handle API error gracefully', () => {
    authServiceSpy.changePassword.and.returnValue(throwError(() => ({
      error: { message: 'Invalid current password' }
    })));

    component.oldPassword = 'WrongCurrentPassword!';
    component.newPassword = 'NewSecretPassword123!';
    component.confirmPassword = 'NewSecretPassword123!';

    component.onSubmitChangePassword();

    expect(component.errorMessage).toBe('Incorrect current password. Please try again.');
    expect(component.isSuccess).toBeFalse();
  });

  it('should open confirmation dialog when Forgot Password link is clicked', () => {
    const event = new MouseEvent('click');
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');

    component.onForgotPasswordClick(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(component.showForgotPasswordConfirmDialog).toBeTrue();
  });

  it('should cancel confirmation dialog when Cancel is clicked', () => {
    component.showForgotPasswordConfirmDialog = true;
    component.cancelForgotPasswordConfirm();

    expect(component.showForgotPasswordConfirmDialog).toBeFalse();
  });

  it('should proceed to reset modal when Continue is clicked on confirmation dialog', () => {
    component.showForgotPasswordConfirmDialog = true;

    component.confirmForgotPasswordProceed();

    expect(component.showForgotPasswordConfirmDialog).toBeFalse();
    expect(dialogRefSpy.close).toHaveBeenCalled();
    expect(dialogSpy.open).toHaveBeenCalled();
  });
});
