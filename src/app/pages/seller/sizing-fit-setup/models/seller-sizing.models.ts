export type ProductCategory = 'Apparel' | 'Footwear' | 'Accessories' | 'Other';
export type MeasurementUnit = 'in' | 'cm';
export type FitType = 'slim' | 'regular' | 'relaxed';

export interface ProductTypeState {
  productName: string;
  sku: string;
  category: string;
  subcategory: string;
  department?: string;
  productType: ProductCategory;
}

export interface SizeRow {
  id: string;
  size: string;
  chest: number | string;
  waist: number | string;
  hips: number | string;
  length: number | string;
}

export interface SizeChartState {
  brandName: string;
  unit: MeasurementUnit;
  uploadedFileName?: string;
  rows: SizeRow[];
}

export interface FitGuideState {
  fitType: FitType;
  fitDescription: string;
  howToMeasure: string;
  aiVideoEnabled: boolean;
}

export interface SizingFitSetupState {
  editingId?: string;
  currentStep: number;
  productType: ProductTypeState;
  sizeChart: SizeChartState;
  fitGuide: FitGuideState;
  isDraft: boolean;
  isPublished: boolean;
}

export interface SizingGuideRecord {
  id: string;
  name: string;
  brand: string;
  sku: string;
  category: string;
  subcategory: string;
  colors: { name: string; hex: string; border?: boolean }[];
  sizesCount: number;
  fitType: string;
  features: { ai: boolean; manual: boolean };
  status: 'Active' | 'Draft';
  resumeStep?: number;
  updatedAt: number;
  updatedTime: string;
  imageUrl: string;
  wizardState: {
    productType: ProductTypeState;
    sizeChart: SizeChartState;
    fitGuide: FitGuideState;
  };
}

export interface WizardStepItem {
  id: number;
  title: string;
  subtitle: string;
}

export const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, title: 'Product type', subtitle: 'Select category' },
  { id: 2, title: 'Size chart', subtitle: 'Add measurements' },
  { id: 3, title: 'Fit guide', subtitle: 'Define fit details' },
  { id: 4, title: 'Review', subtitle: 'Confirm & publish' }
];

export const INITIAL_SIZING_FIT_SETUP_STATE: SizingFitSetupState = {
  editingId: undefined,
  currentStep: 1,
  productType: {
    productName: '',
    sku: '',
    category: 'Shirts',
    subcategory: 'Casual Shirts',
    department: 'Unisex',
    productType: 'Apparel'
  },
  sizeChart: {
    brandName: '',
    unit: 'in',
    rows: []
  },
  fitGuide: {
    fitType: 'regular',
    fitDescription: 'Classic relaxed cut with comfortable room through chest and waist.',
    howToMeasure: 'Measure around the fullest part of your chest, keeping the tape horizontal.',
    aiVideoEnabled: false
  },
  isDraft: false,
  isPublished: false
};

export const INITIAL_SIZING_GUIDES: SizingGuideRecord[] = [
  {
    id: '1',
    name: 'Classic Cotton T-Shirt',
    brand: 'ComfortWear',
    sku: 'TSH-001-BLK-M',
    category: 'Apparel',
    subcategory: 'T-Shirts',
    colors: [
      { name: 'Black', hex: '#111827' },
      { name: 'White', hex: '#FFFFFF', border: true }
    ],
    sizesCount: 5,
    fitType: 'Regular Fit',
    features: { ai: true, manual: false },
    status: 'Active',
    updatedAt: Date.now() - 2 * 86400000,
    updatedTime: '2 days ago',
    imageUrl: '/assets/seller/product-tshirt.png',
    wizardState: {
      productType: {
        productName: 'Classic Cotton T-Shirt',
        sku: 'TSH-001-BLK-M',
        category: 'Shirts',
        subcategory: 'T-Shirts',
        department: 'Unisex',
        productType: 'Apparel'
      },
      sizeChart: {
        brandName: 'ComfortWear',
        unit: 'in',
        rows: [
          { id: '1-xs', size: 'XS', chest: '34-36', waist: '28-30', hips: '35-37', length: '27' },
          { id: '1-s', size: 'S', chest: '36-38', waist: '30-32', hips: '37-39', length: '28' },
          { id: '1-m', size: 'M', chest: '38-40', waist: '32-34', hips: '39-41', length: '29' },
          { id: '1-l', size: 'L', chest: '40-42', waist: '34-36', hips: '41-43', length: '30' },
          { id: '1-xl', size: 'XL', chest: '42-44', waist: '36-38', hips: '43-45', length: '31' }
        ]
      },
      fitGuide: {
        fitType: 'regular',
        fitDescription: 'Standard comfortable fit with breathable cotton drape.',
        howToMeasure: 'Measure around the fullest part of your chest, keeping the tape horizontal.',
        aiVideoEnabled: true
      }
    }
  },
  {
    id: '2',
    name: 'Slim Fit Denim Jeans',
    brand: 'Urban Denim Co.',
    sku: 'JNS-045-BLU-32',
    category: 'Apparel',
    subcategory: 'Jeans',
    colors: [
      { name: 'Blue', hex: '#0000FF' },
      { name: 'Black', hex: '#111827' }
    ],
    sizesCount: 7,
    fitType: 'Slim Fit',
    features: { ai: true, manual: false },
    status: 'Active',
    updatedAt: Date.now() - 5 * 86400000,
    updatedTime: '5 days ago',
    imageUrl: '/assets/seller/product-jeans.png',
    wizardState: {
      productType: {
        productName: 'Slim Fit Denim Jeans',
        sku: 'JNS-045-BLU-32',
        category: 'Pants',
        subcategory: 'Jeans',
        department: 'Unisex',
        productType: 'Apparel'
      },
      sizeChart: {
        brandName: 'Urban Denim Co.',
        unit: 'in',
        rows: [
          { id: '2-28', size: '28', chest: '-', waist: '28', hips: '35', length: '30' },
          { id: '2-30', size: '30', chest: '-', waist: '30', hips: '37', length: '30' },
          { id: '2-32', size: '32', chest: '-', waist: '32', hips: '39', length: '32' },
          { id: '2-34', size: '34', chest: '-', waist: '34', hips: '41', length: '32' },
          { id: '2-36', size: '36', chest: '-', waist: '36', hips: '43', length: '32' },
          { id: '2-38', size: '38', chest: '-', waist: '38', hips: '45', length: '34' },
          { id: '2-40', size: '40', chest: '-', waist: '40', hips: '47', length: '34' }
        ]
      },
      fitGuide: {
        fitType: 'slim',
        fitDescription: 'Close to body tailored silhouette through hip and thigh.',
        howToMeasure: 'Measure around your natural waistline and down the inside leg.',
        aiVideoEnabled: true
      }
    }
  },
  {
    id: '3',
    name: 'Running Sneakers Pro',
    brand: 'SportTech',
    sku: 'SNK-789-WHT-10',
    category: 'Footwear',
    subcategory: 'Sneakers',
    colors: [
      { name: 'White', hex: '#FFFFFF', border: true },
      { name: 'Black', hex: '#111827' }
    ],
    sizesCount: 12,
    fitType: 'Regular Fit',
    features: { ai: false, manual: true },
    status: 'Active',
    updatedAt: Date.now() - 7 * 86400000,
    updatedTime: '1 week ago',
    imageUrl: '/assets/seller/product-sneakers.png',
    wizardState: {
      productType: {
        productName: 'Running Sneakers Pro',
        sku: 'SNK-789-WHT-10',
        category: 'Shoes',
        subcategory: 'Sneakers',
        department: 'Unisex',
        productType: 'Footwear'
      },
      sizeChart: {
        brandName: 'SportTech',
        unit: 'cm',
        rows: [
          { id: '3-7', size: 'US 7', chest: '-', waist: '-', hips: '-', length: '25.0' },
          { id: '3-8', size: 'US 8', chest: '-', waist: '-', hips: '-', length: '26.0' },
          { id: '3-9', size: 'US 9', chest: '-', waist: '-', hips: '-', length: '27.0' },
          { id: '3-10', size: 'US 10', chest: '-', waist: '-', hips: '-', length: '28.0' },
          { id: '3-11', size: 'US 11', chest: '-', waist: '-', hips: '-', length: '29.0' },
          { id: '3-12', size: 'US 12', chest: '-', waist: '-', hips: '-', length: '30.0' },
          { id: '3-75', size: 'US 7.5', chest: '-', waist: '-', hips: '-', length: '25.5' },
          { id: '3-85', size: 'US 8.5', chest: '-', waist: '-', hips: '-', length: '26.5' },
          { id: '3-95', size: 'US 9.5', chest: '-', waist: '-', hips: '-', length: '27.5' },
          { id: '3-105', size: 'US 10.5', chest: '-', waist: '-', hips: '-', length: '28.5' },
          { id: '3-115', size: 'US 11.5', chest: '-', waist: '-', hips: '-', length: '29.5' },
          { id: '3-13', size: 'US 13', chest: '-', waist: '-', hips: '-', length: '31.0' }
        ]
      },
      fitGuide: {
        fitType: 'regular',
        fitDescription: 'True to size with cushioned arch support.',
        howToMeasure: 'Stand on a piece of paper and measure from heel to longest toe.',
        aiVideoEnabled: false
      }
    }
  },
  {
    id: '4',
    name: 'Leather Crossbody Bag',
    brand: 'Urban Leather',
    sku: 'BAG-234-BRN',
    category: 'Accessories',
    subcategory: 'Bags',
    colors: [
      { name: 'Brown', hex: '#A52A2A' },
      { name: 'Black', hex: '#111827' }
    ],
    sizesCount: 3,
    fitType: 'Regular Fit',
    features: { ai: false, manual: true },
    status: 'Draft',
    updatedAt: Date.now() - 3 * 86400000,
    updatedTime: '3 days ago',
    imageUrl: '/assets/seller/product-bag.png',
    wizardState: {
      productType: {
        productName: 'Leather Crossbody Bag',
        sku: 'BAG-234-BRN',
        category: 'Accessories',
        subcategory: 'Bags',
        department: 'Unisex',
        productType: 'Accessories'
      },
      sizeChart: {
        brandName: 'Urban Leather',
        unit: 'in',
        rows: [
          { id: '4-s', size: 'Small', chest: '8', waist: '3', hips: '-', length: '6' },
          { id: '4-m', size: 'Medium', chest: '10', waist: '3.5', hips: '-', length: '7.5' },
          { id: '4-l', size: 'Large', chest: '12', waist: '4', hips: '-', length: '9' }
        ]
      },
      fitGuide: {
        fitType: 'regular',
        fitDescription: 'Adjustable crossbody strap fits comfortably across torso.',
        howToMeasure: 'Measure width, depth, and height of bag body.',
        aiVideoEnabled: false
      }
    }
  }
];
