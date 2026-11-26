# Zimutail Seller Journey Implementation Guide & Developer Rules

> **Audience**: Frontend Developers (Internal & Teammates)  
> **Location**: `frontend/zimutail-frontend/SELLER_JOURNEY_DEVELOPER_RULES.md`  
> **Status**: Active Working Standard  

---

## 1. Architectural Scope & Multi-Role Principles

Zimutail is an AI-powered sizing & apparel fit platform serving three primary user roles:
1. **Public / Shared**: Landing (`/`), Authentication (`/login`, `/signup`, `/oauth2/callback`), Password Recovery, Policies (`/privacy-policy`).
2. **Customer Journey (Live & Complete)**: Manual measurements (`/manual-measurements`), AI video measurements (`/ai-video-measurements`), personal sizing profiles (`/profile-management`), recommendation dashboard (`/dashboard`).
3. **Seller Journey (Starting Now)**: Seller Hub dashboard (`/seller/dashboard`), multi-step sizing fit setup wizard (`/seller/sizing-setup`).
4. **Admin Journey (Upcoming)**: Platform oversight, merchant onboarding, tier activation, usage telemetry.

---

## 2. Strict Developer Rules & Contribution Guidelines

All frontend developers working on Zimutail **must strictly follow these rules**:

### Rule 1: Isolation of Changes (Frontend Only)
- Never create, edit, or push files outside the `frontend/` directory (e.g. root docs, root config scripts).
- Keep all documentation and guides strictly inside `frontend/zimutail-frontend/`.
- No scratch/debug scripts or raw JSON dumps should ever be committed to git.

### Rule 2: Git Etiquette
- Never commit or push directly to `main` without explicit approval and review.
- Always create a descriptive feature branch: `feat/seller-...` or `fix/...`.
- Run compilation verification (`npm run build --prefix frontend/zimutail-frontend`) before requesting review.

### Rule 3: Angular & Component Architecture
- Use **Angular 20 Standalone Components** (`standalone: true`, modern control flow `@if`, `@for`). No `NgModule`.
- Use **Angular Signals** (`signal<T>`, `computed()`) for component and service reactivity.
- Keep components focused and modular: Break multi-step wizards into individual step subcomponents rather than monolithic single files.

### Rule 4: Styling Standards
- Follow Tailwind CSS utility classes and the design tokens defined in `src/styles.css` (variables `--color-primary: #6366f1`, `--color-blue: #2563eb`, `.btn-primary`, `.form-card`, `.option-card`).
- Ensure all components are responsive across desktop, tablet (<=1024px), and mobile (<=768px).

---

## 3. Seller Hub Layout & Navigation

The Seller Hub features a dedicated layout distinct from the Consumer layout:

```
+-----------------------------------------------------------------------------------+
|  Seller Hub  |  Dashboard  Inventory  Sales  Locations  People  Ratings  | [3] [SJ]|
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [Main Content Viewport: /seller/dashboard OR /seller/sizing-setup]               |
|                                                                                   |
+-----------------------------------------------------------------------------------+
|  Seller Hub Footer (Quick Links, Resources, Contact, Copyright 2026)               |
+-----------------------------------------------------------------------------------+
```

- **Header (`SellerHeaderComponent`)**:
  - Logo: `Seller Hub` wordmark.
  - Navigation tabs: `Dashboard`, `Inventory`, `Sales`, `Locations`, `People`, `Ratings`.
  - Right utility actions: Notification badge (`3`), User Avatar badge (`SJ` - Sarah Johnson).
- **Footer (`SellerFooterComponent`)**:
  - Four-column footer (`Seller Hub` tagline, `Quick Links`, `Resources`, `Contact`, Legal links).

---

## 4. Figma Design Specification (Node `959:2`)

The Figma canvas specifies 8 views consolidated into a cohesive dashboard + 4-step wizard:

### View A: Seller Dashboard (Figma Screens 1 & 8)
- **Welcome Hero**: Greeting banner with "Create New Sizing Guide" CTA button.
- **Top Metrics**:
  - Fit Satisfaction: `89%` (+4% overall customer satisfaction).
  - AI Measure Accuracy: `94%`.
  - Manual Accuracy: `81%`.
  - Review Count: `344 total reviews`.
- **Accuracy Chart**: AI vs Manual comparison bar chart across categories (T-Shirt, Jeans, Sneakers).
- **Recent Reviews Card**: Emily T. review card with avatar, rating, and AI badge.
- **Published Sizing Guides Table (Screen 8)**: Data grid showing product name, SKU, category, sizes available, and status.

### View B: Sizing Fit Setup Wizard (Figma Screens 2 - 7)
Consolidated into a 4-step wizard with a top progress stepper (`Product Type` -> `Size Chart` -> `Fit Guide` -> `Review`):

1. **Step 1: Product Type (`962:1362`)**:
   - Product Name (required).
   - SKU (Stock Keeping Unit, required).
   - Category (`Shirts`, `Pants`, `Dresses`, `Sweaters`, etc.).
   - Subcategory (`Formal`, `Casual`, `Turtleneck`, etc.).
   - Product Type selection cards: `Apparel` (clothing), `Footwear` (shoes/boots), `Accessories` (watches/bags).
   - Download CSV Template banner.

2. **Step 2: Size Chart & Measurements (`962:1775` & `962:2132`)**:
   - Brand Name (optional).
   - Measurement Unit toggle: `Inches (in)` vs `Centimeters (cm)`.
   - CSV File Upload / Import.
   - Size Matrix Table: Rows for `XS`, `S`, `M`, `L`, `XL`, `2XL`, etc.
   - Dimension columns: `Chest`, `Waist`, `Hips`, `Length`.
   - Ability to "Add Size Manually" or remove rows.

3. **Step 3: Fit Guide & AI Video Measurement (`962:2514` & `962:2926`)**:
   - Fit Type Cards: `Slim Fit` (tailored), `Regular Fit` (standard), `Relaxed Fit` (loose).
   - Fit Description textarea with guidance placeholder.
   - "How to Measure" instructions textarea.
   - **AI Video Measurement Toggle**:
     - Status badge: `Disabled` (default) vs `Enabled` (green pill).
     - Benefits banner explaining real-time proportions analysis.
     - "Preview Demo" interactive button.

4. **Step 4: Review & Publish (`962:3380`)**:
   - Consolidated summary cards displaying all choices from Steps 1, 2, and 3.
   - Action buttons: `Back`, `Save Draft`, `Publish Sizing Guide`.
   - On publish: Redirects to `/seller/dashboard` with the new sizing guide visible in the grid.

---

## 5. Target Codebase Structure for Seller Journey

```
src/app/pages/seller/
├── layout/
│   ├── seller-header/
│   │   ├── seller-header.component.ts
│   │   └── seller-header.html
│   ├── seller-footer/
│   │   ├── seller-footer.component.ts
│   │   └── seller-footer.html
│   ├── seller-layout.component.ts
│   └── seller-layout.html
│
├── dashboard/
│   ├── seller-dashboard.component.ts
│   └── seller-dashboard.html
│
└── sizing-fit-setup/
    ├── sizing-fit-setup.component.ts
    ├── sizing-fit-setup.html
    ├── models/
    │   └── seller-sizing.models.ts
    ├── services/
    │   └── seller-sizing.service.ts
    └── steps/
        ├── step1-product-type/
        │   ├── step1-product-type.component.ts
        │   └── step1-product-type.html
        ├── step2-size-chart/
        │   ├── step2-size-chart.component.ts
        │   └── step2-size-chart.html
        ├── step3-fit-guide/
        │   ├── step3-fit-guide.component.ts
        │   └── step3-fit-guide.html
        └── step4-review/
            ├── step4-review.component.ts
            └── step4-review.html
```

---

## 6. Implementation Phasing Strategy

To keep PRs clean and allow collaborative review:

- **Phase 1**: Layout Foundation & Routing (`seller-layout`, `seller-header`, `seller-footer`, routing in `app.routes.ts`).
- **Phase 2**: Sizing Wizard State Management (`seller-sizing.service.ts` with Angular Signals & local draft storage).
- **Phase 3**: Wizard Steps 1 & 2 (`step1-product-type`, `step2-size-chart` with CSV template download and manual matrix).
- **Phase 4**: Wizard Steps 3 & 4 (`step3-fit-guide` with AI video toggle, `step4-review` with publish trigger).
- **Phase 5**: Seller Dashboard (`seller-dashboard` with metrics, accuracy chart, and published sizing guide table).

