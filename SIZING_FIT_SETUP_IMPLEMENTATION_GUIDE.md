# Sizing Fit Setup Wizard: Implementation Guide & Architecture Blueprint

> **Audience**: Frontend Developers & Antigravity AI Coding Assistant  
> **Target Route**: `/seller/sizing-setup`  
> **Source Directory**: `frontend/zimutail-frontend/src/app/pages/seller/sizing-fit-setup/`  
> **Status**: Ready for Feature Implementation (Scaffolded & Compiling)  

---

## 1. Critical Background: The Figma Layout & 1440px Container Solution

Before writing any UI code, both the developer and their AI assistant **must understand the layout foundation** established across the Seller Hub:

### The Layout Misalignment Problem (What Went Wrong Previously)
In earlier iterations, the Seller Header used a wide layout (`max-w-[1440px] px-6 lg:px-10`), while page contents used narrower containers (`max-w-[1160px]` or `max-w-[1280px]`). This created an awkward gutter gap:
- The left edge of cards did not align with the `Seller Hub` logo.
- The right edge did not align with the merchant profile badge (`SJ`).

### The Standardized Solution (Option B - Enforced Across All Seller Views)
Every top-level page in the Seller Journey **strictly adheres to the 1440px grid**:
```html
<div class="max-w-[1440px] mx-auto px-6 lg:px-10 py-8 animate-fade-in font-roboto flex flex-col gap-6">
  <!-- Content here aligns 1:1 with Header and Footer -->
</div>
```

### Visual & Design Tokens Checklist:
1. **Typography**: Strictly use `font-roboto` (Roboto is the Zimutail standard font).
2. **Container Width**: Always `max-w-[1440px] mx-auto px-6 lg:px-10`.
3. **Card Styling**: `bg-white rounded-[14px] border border-black/10 p-6 sm:p-8 shadow-sm`.
4. **Primary Brand Colors**:
   - Primary Blue / Active Accent: `#155DFC`
   - Purple Accent: `#9810FA`
   - Success Green: `#00A63E`
   - Text Primary: `#1E2939`
   - Text Secondary / Subtitles: `#6A7282`
   - Subtle Card Backgrounds: `#FAF5FF` (AI Purple tint) and `#EFF6FF` (Blue tint).
5. **Inline Vectors Only**: Do NOT save separate `.svg` files into `public/assets/`. Keep SVG icons inline directly in templates with exact stroke widths (`1.33` or `2`) and `shrink-0` to guarantee crisp, pixel-perfect rendering.

---

## 2. Architecture & File Structure

The Sizing Fit Setup Wizard is designed as a modular 4-step wizard with clean separation of concerns:

```
src/app/pages/seller/sizing-fit-setup/
├── sizing-fit-setup.component.ts        <-- Master Wizard Orchestrator (Standalone)
├── sizing-fit-setup.html                <-- 1440px Shell, Stepper, Step Switcher, Footer
│
├── models/
│   └── seller-sizing.models.ts          <-- Strong TypeScript types & default state
│
├── services/
│   └── seller-sizing.service.ts         <-- Central Angular Signals state manager
│
├── components/                          <-- Reusable UI components used in multiple steps
│   ├── sizing-stepper/                  <-- Top 4-step progress tracker
│   │   ├── sizing-stepper.component.ts
│   │   └── sizing-stepper.html
│   ├── sizing-step-footer/              <-- Back, Save Draft, Continue / Publish bar
│   │   ├── sizing-step-footer.component.ts
│   │   └── sizing-step-footer.html
│   └── sizing-option-card/              <-- Reusable selectable option cards (radio border)
│       ├── sizing-option-card.component.ts
│       └── sizing-option-card.html
│
└── steps/                               <-- Wizard step subcomponents
    ├── step1-product-type/              <-- Page 1: Product Name, SKU, Category, Apparel Type
    │   ├── step1-product-type.component.ts
    │   └── step1-product-type.html
    ├── step2-size-chart/                <-- Page 2: Brand, Unit Toggle, CSV Upload, Size Matrix
    │   ├── step2-size-chart.component.ts
    │   └── step2-size-chart.html
    ├── step3-fit-guide/                 <-- Page 3: Fit Silhouette, Descriptions, AI Video Toggle
    │   ├── step3-fit-guide.component.ts
    │   └── step3-fit-guide.html
    └── step4-review/                    <-- Page 4: Review Summary & Publish to Dashboard
        ├── step4-review.component.ts
        └── step4-review.html
```

---

## 3. State Management via Angular Signals (`SellerSizingService`)

State is centralized in `SellerSizingService` and persisted to `localStorage` so a seller never loses progress if the page reloads.

### Key Service Signals & Computeds:
- `currentStep()`: Number (1, 2, 3, or 4).
- `productType()`: Current Step 1 state (`productName`, `sku`, `category`, `subcategory`, `productType`).
- `sizeChart()`: Current Step 2 state (`brandName`, `unit` ['in' | 'cm'], `uploadedFileName`, `rows`).
- `fitGuide()`: Current Step 3 state (`fitType` ['slim' | 'regular' | 'relaxed'], `fitDescription`, `howToMeasure`, `aiVideoEnabled`).
- `steps`: Step metadata array (`WIZARD_STEPS`).
- `isFirstStep()` / `isLastStep()`: Step navigation boundaries.

### State Mutation Methods:
- `goToStep(step: number)`: Jumps to any valid step.
- `nextStep()` / `prevStep()`: Navigates forward/backward.
- `updateProductType(patch)`: Updates Step 1 fields.
- `updateSizeChart(patch)`: Updates Step 2 metadata.
- `updateSizeRows(rows)`: Updates the size matrix rows array.
- `updateFitGuide(patch)`: Updates Step 3 fit and AI camera preferences.
- `saveDraft()`: Marks as draft and persists.
- `publishGuide()`: Finalizes guide and redirects to `/seller/dashboard`.

---

## 4. Step-by-Step Implementation Guide for the First 3 Pages

### Page 1: Step 1 — Product Type & Category (`step1-product-type`)
**Figma Reference**: Node `962:1362`  
**Purpose**: Collect product identification and assign high-level garment category.

**Elements to Polish & Implement**:
1. **Product Type Selection Cards**:
   - 3 selectable options: `Apparel`, `Footwear`, `Accessories`.
   - Uses `<app-sizing-option-card>` with `[selected]="productType().productType === type"`.
   - Displays clean inline category icons.
2. **Form Fields**:
   - `Product Name` (Required): e.g. "Classic Cotton Crewneck T-Shirt".
   - `SKU` (Required): e.g. "ZIM-TSH-001".
   - `Category` (Required Dropdown): `Shirts`, `Pants`, `Dresses`, `Sweaters`, `Jackets`, `Shoes`, `Accessories`.
   - `Subcategory` (Dropdown): `Casual`, `Formal`, `Athletic`, `Outerwear`, `Slim`, `Turtleneck`.
3. **Download Template Banner**:
   - `#EFF6FF` container with border `#155DFC`/20.
   - "Download Template" button that generates a standardized CSV with default headers (`Size,Chest,Waist,Hips,Length`).
4. **Validation**:
   - `Product Name` and `SKU` must not be empty before the seller can click Continue.

---

### Page 2: Step 2 — Size Chart & Measurements (`step2-size-chart`)
**Figma Reference**: Node `962:1775` & `962:2132`  
**Purpose**: Build or import the exact size matrix for the product.

**Elements to Polish & Implement**:
1. **Brand Name Input (Optional)**:
   - Text input for brand identity (e.g. "Zimutail Studio").
2. **Measurement Unit Toggle**:
   - Pill toggle for `Inches (in)` vs `Centimeters (cm)`.
   - Clicking changes `sizeChart().unit` and automatically updates table column headers.
3. **CSV Drag-and-Drop & File Picker**:
   - Dashed border card (`border-dashed border-gray-300 hover:border-[#155DFC]`).
   - Supports selecting `.csv` file. When selected, displays file name with green success indicator.
   - *Optional enhancement*: Implement lightweight client-side CSV parsing to populate `rows` automatically.
4. **Dynamic Size Matrix Grid**:
   - Columns: `Size`, `Chest (<unit>)`, `Waist (<unit>)`, `Hips (<unit>)`, `Length (<unit>)`, `Action`.
   - Default starter rows: `XS`, `S`, `M`, `L`, `XL`.
   - "+ Add Size Row" button at top-right to append a new row dynamically.
   - Trash icon on each row to remove that specific size.
   - All input changes call `updateRow(id, field, value)` which updates the Angular Signal array.

---

### Page 3: Step 3 — Fit Guide & AI Video Measurement (`step3-fit-guide`)
**Figma Reference**: Node `962:2514` & `962:2926`  
**Purpose**: Help shoppers understand the cut and toggle AI camera sizing.

**Elements to Polish & Implement**:
1. **Fit Type Selection Cards**:
   - 3 selectable cards:
     - `Slim Fit`: "Fitted closer to the body through the chest, waist, and sleeves."
     - `Regular Fit`: "Standard classic cut with comfortable ease across shoulders and torso."
     - `Relaxed Fit`: "Roomy, casual drape with extra ease for active comfort or layering."
   - Uses `<app-sizing-option-card>` with `[selected]="fitGuide().fitType === type"`.
2. **Customer Guidance Textareas**:
   - `Fit Description`: Textarea with default placeholder guidance.
   - `How to Measure Instructions`: Textarea explaining where tape measures should be placed.
3. **AI Video Measurement Integration Card**:
   - Light green tint background (`#F0FDF4`) when enabled, subtle gray when disabled.
   - Status badge: `Enabled` (`#00A63E`) vs `Disabled` (gray).
   - Interactive toggle switch (`w-12 h-6` pill with smooth ball animation).
   - "Preview Demo" trigger button for previewing computer vision body proportion detection.

---

### Page 4: Step 4 — Review & Publish (`step4-review`)
**Figma Reference**: Node `962:3380`  
**Purpose**: Consolidated summary of Steps 1-3 with direct edit jump links and live publishing.

**Elements Already Scaffolded**:
- Three summary cards for Product Info, Size Table Preview, and Fit & AI Settings.
- Quick "Edit" link on each section jumping directly to `editStep(1)`, `editStep(2)`, or `editStep(3)`.
- On clicking "Publish Sizing Guide" in the footer, `publishGuide()` persists the data and navigates back to `/seller/dashboard`.

---

## 5. Developer Rules & Verification Workflow

When continuing implementation with the Antigravity AI assistant:

1. **Working Directory**: Work strictly within `frontend/zimutail-frontend/`. Never touch or modify files outside the frontend folder.
2. **Git Branching**: Do not commit or push to `main` without review.
3. **Build Verification**:
   Always verify clean compilation before concluding turns:
   ```bash
   npm run build --prefix frontend/zimutail-frontend
   ```
4. **Dev Server URL**:
   Inspect the live wizard in the browser:
   `http://localhost:4200/seller/sizing-setup`
5. **No Monolithic Components**:
   Keep step logic partitioned in their respective step components (`step1`, `step2`, `step3`, `step4`) rather than placing all forms in `sizing-fit-setup.component.ts`.

