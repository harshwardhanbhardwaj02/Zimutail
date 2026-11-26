import { Routes } from '@angular/router';
import { guestGuard } from './core/auth/guest.guard';
import { authGuard } from './core/auth/auth.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';

export const routes: Routes = [
  // --- Public / Shared Routes ---
  {
    path: '',
    loadComponent: () => import('./pages/shared/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/shared/signup/signup.component').then(m => m.SignupComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/shared/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'oauth2/callback',
    loadComponent: () =>
      import('./pages/shared/oauth2-callback/oauth2-callback.component').then(m => m.OAuth2CallbackComponent)
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./pages/shared/privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent)
  },
  {
    path: 'health',
    loadComponent: () => import('./pages/shared/health/health.component').then(m => m.HealthComponent)
  },

  // --- Customer Journey Routes ---
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/customer/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'manual-measurements',
    loadComponent: () =>
      import('./pages/customer/manual-measurements/bodymeasurements.component').then(m => m.MeasurementComponent),
    canActivate: [authGuard]
  },
  {
    path: 'ai-video-measurements',
    loadComponent: () =>
      import('./pages/customer/ai-video-measurements/videomeasurement.component').then(
        m => m.VideoMeasurementComponent
      ),
    canActivate: [authGuard]
  },
  {
    path: 'profile-management',
    loadComponent: () =>
      import('./pages/customer/profile-management/profilemanagement.component').then(
        m => m.ProfileManagementComponent
      ),
    canActivate: [authGuard],
    canDeactivate: [unsavedChangesGuard]
  },

  // --- Backward-Compatible Redirects for Previous URLs ---
  { path: 'body-measurements', redirectTo: 'manual-measurements', pathMatch: 'full' },
  { path: 'video-measurements', redirectTo: 'ai-video-measurements', pathMatch: 'full' },

  // --- Seller Journey Routes (Dedicated Seller Layout) ---
  {
    path: 'seller',
    loadComponent: () =>
      import('./pages/seller/layout/seller-layout.component').then(m => m.SellerLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/seller/dashboard/seller-dashboard.component').then(m => m.SellerDashboardComponent)
      },
      {
        path: 'sizing-setup',
        loadComponent: () =>
          import('./pages/seller/sizing-fit-setup/sizing-fit-setup.component').then(
            m => m.SizingFitSetupComponent
          )
      },
      { path: '**', redirectTo: 'dashboard' }
    ]
  },

  { path: '**', redirectTo: '' }
];
