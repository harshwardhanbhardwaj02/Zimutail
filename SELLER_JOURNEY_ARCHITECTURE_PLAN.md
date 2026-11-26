# Zimutail Multi-Role Architecture & Comprehensive Folder Structure Plan

> **Audience**: Frontend Team & Lead Engineers  
> **Location**: `frontend/zimutail-frontend/SELLER_JOURNEY_ARCHITECTURE_PLAN.md`  
> **Status**: Approved Blueprint for Implementation  

---

## 1. Executive Summary & Vision

Zimutail is an AI-driven fit-recommendation and sizing platform engineered for multiple distinct user personas:
1. **Public / Shared**: Landing, Authentication (Sign In, Sign Up, OIDC, OTP Verification, Password Recovery, Policies).
2. **Customer Journey (Live & Complete)**: End-consumer body measurements (Manual Measurements & AI Video Measurements), personal sizing profiles, and recommendation dashboard.
3. **Seller Journey (Starting Now)**: Merchant dashboard, sizing fit setup (4-step wizard), size chart matrix, and live grid publishing.
4. **Admin Journey (Upcoming)**: Platform oversight, merchant onboarding verification, usage telemetry, and subscription billing.
5. **Future Roles (Extensible)**: Designed with modular domain separation so additional roles (e.g., `BrandStaff`, `Stylist`, `Support`) can plug in cleanly.

---

## 2. Multi-Role Shell & Layout Strategy

Different journeys require different layouts:

```mermaid
graph TD
    Root([Browser Navigation]) --> Shell[Global App Shell]
    
    Shell --> PublicPages[Public / Shared Auth Pages]
    Shell --> CustomerShell[Customer Layout: Consumer Navbar + Footer + Chatbot]
    Shell --> SellerShell[Seller Layout: Left Sidebar + Seller Header]
    Shell --> AdminShell[Admin Layout: Operations Console]

    subgraph "Public / Shared"
        PublicPages --> Home[/]
        PublicPages --> Login[/login]
        PublicPages --> Signup[/signup]
        PublicPages --> OIDC[/oauth2/callback]
        PublicPages --> Verify[/verify-email]
        PublicPages --> Policies[/privacy-policy]
    end

    subgraph "Customer Journey"
        CustomerShell --> CDash[/dashboard]
        CustomerShell --> CManual[/manual-measurements]
        CustomerShell --> CAIVideo[/ai-video-measurements]
        CustomerShell --> CProfiles[/profile-management]
    end

    subgraph "Seller Journey"
        SellerShell --> SDash[/seller/dashboard]
        SellerShell --> SWizard[/seller/sizing-setup]
        SWizard --> S1[Step 1: Product Type]
        SWizard --> S2[Step 2: Size Chart]
        SWizard --> S3[Step 3: Fit Guide]
        SWizard --> S4[Step 4: Review & Publish]
    end

    subgraph "Admin Journey (Upcoming)"
        AdminShell --> ADash[/admin/dashboard]
        AdminShell --> ASellers[/admin/sellers]
        AdminShell --> AQuotas[/admin/quotas]
    end
```

### Layout Separation Rules:
- **Public / Shared Auth**: Rendered without sidebars; uses consumer header or dedicated auth card shell.
- **Customer Pages**: Standard consumer navigation with consumer profile switcher and bottom footer.
- **Seller Pages (`/seller/**`)**: Dedicated **Seller Hub Layout** from Figma (`959-2`):
  - Left navigation sidebar (`Dashboard`, `Inventory`, `Sales`, `Locations`, `People`, `Ratings`).
  - Seller top header with breadcrumb navigation, search, notifications, and merchant profile badge.
  - No consumer footer or consumer chatbot overlay interfering with the wizard workspace.

---

## 3. Standardized Folder Structure Blueprint

To accommodate all current and future roles without collisions, the `src/app/` folder is structured as follows:

```
src/app/
├── app.config.ts
├── app.routes.ts
├── app.html
├── app.ts
│
├── core/                               <-- Core singleton services, guards, interceptors, layouts
│   ├── auth/
│   │   ├── auth.guard.ts
│   │   ├── guest.guard.ts
│   │   └── role.guard.ts               <-- [NEW] Enforce role access ('customer' | 'seller' | 'admin')
│   ├── guards/
│   │   └── unsaved-changes.guard.ts
│   ├── interceptors/
│   │   └── auth.interceptor.ts
│   ├── layouts/                        <-- Multi-role layout shells
│   │   ├── customer-layout/            <-- Consumer Navbar + Footer + Chatbot
│   │   ├── seller-layout/              <-- [NEW] Seller Sidebar + Seller Header
│   │   └── admin-layout/               <-- [Reserved] Admin console layout
│   ├── models/
│   │   └── auth.models.ts
│   ├── services/
│   │   ├── app-config.service.ts
│   │   ├── auth.service.ts
│   │   └── profile.service.ts
│   └── utils/
│       └── error.utils.ts
│
├── pages/                              <-- Feature pages grouped by role / domain
│   ├── shared/                         <-- Shared pages accessible across roles
│   │   ├── home/
│   │   ├── login/
│   │   ├── signup/
│   │   ├── verify-email/
│   │   ├── oauth2-callback/
│   │   ├── privacy-policy/
│   │   └── health/
│   │
│   ├── customer/                       <-- Customer Journey pages
│   │   ├── dashboard/
│   │   ├── manual-measurements/        <-- Renamed from bodymeasurements
│   │   ├── ai-video-measurements/      <-- Renamed from videomeasurement
│   │   └── profile-management/
│   │
│   ├── seller/                         <-- Seller Journey pages (Starting Now)
│   │   ├── dashboard/                  <-- Seller Hub Dashboard (Figma Screen 1 & 8)
│   │   └── sizing-fit-setup/           <-- Sizing Fit Wizard (Figma Screens 2 - 7)
│   │       ├── sizing-fit-setup.component.ts
│   │       ├── steps/
│   │       │   ├── step1-product-type/
│   │       │   ├── step2-size-chart/
│   │       │   ├── step3-fit-guide/
│   │       │   └── step4-review/
│   │       ├── services/
│   │       │   └── seller-sizing.service.ts
│   │       └── models/
│   │           └── seller.models.ts
│   │
│   └── admin/                          <-- [Reserved] Admin Journey pages
│       ├── dashboard/
│       ├── sellers/
│       └── billing/
│
└── shared/                             <-- Reusable UI components & utilities
    ├── components/
    │   ├── auth-layout/
    │   ├── brand-card/
    │   ├── button/
    │   ├── modal/
    │   ├── subnav/
    │   ├── unit-toggle/
    │   └── ...
    └── styles/
```

---

## 4. Routing Table & URL Updates

### URL Updates for Customer Pages:
- `/body-measurements` $\rightarrow$ `/manual-measurements` (with redirect alias for backwards compatibility)
- `/video-measurements` $\rightarrow$ `/ai-video-measurements` (with redirect alias for backwards compatibility)

### Consolidated Routing Definition (`app.routes.ts`):
```typescript
export const routes: Routes = [
  // --- Public / Shared Routes ---
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  { path: 'oauth2/callback', component: OAuth2CallbackComponent },
  { path: 'verify-email', component: VerifyEmailComponent },
  { path: 'privacy-policy', component: PrivacyPolicyComponent },
  { path: 'health', component: HealthComponent },

  // --- Customer Journey Routes (Customer Layout Shell) ---
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'manual-measurements', component: MeasurementComponent, canActivate: [authGuard] },
  { path: 'ai-video-measurements', component: VideoMeasurementComponent, canActivate: [authGuard] },
  { path: 'profile-management', component: ProfileManagementComponent, canActivate: [authGuard], canDeactivate: [unsavedChangesGuard] },
  
  // Legacy URL Redirects (guarantees old bookmarks/links continue working)
  { path: 'body-measurements', redirectTo: 'manual-measurements', pathMatch: 'full' },
  { path: 'video-measurements', redirectTo: 'ai-video-measurements', pathMatch: 'full' },

  // --- Seller Journey Routes (Seller Layout Shell) ---
  {
    path: 'seller',
    component: SellerLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: SellerDashboardComponent },
      { path: 'sizing-setup', component: SizingFitSetupComponent }
    ]
  },

  // --- Admin Journey Routes (Future) ---
  {
    path: 'admin',
    redirectTo: 'admin/dashboard',
    pathMatch: 'full'
  },

  { path: '**', redirectTo: '' }
];
```

---

## 5. Execution Strategy for Immediate Deployment

Because the new developer has **not yet started**, we can execute this cleanup and push to `main` right now:
1. **Update URLs**: Update the routes and template links for `manual-measurements` and `ai-video-measurements`.
2. **Organize Directory Structure**: Move pages into `pages/shared/`, `pages/customer/`, and scaffold `pages/seller/`.
3. **Verify Build**: Run `npm run build` to confirm zero compilation or path resolution errors.
4. **Merge to Main**: Push the clean, structured baseline to `main` so the new developer pulls the exact target structure from day one.
