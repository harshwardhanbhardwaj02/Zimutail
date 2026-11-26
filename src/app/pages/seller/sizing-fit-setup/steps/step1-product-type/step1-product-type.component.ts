import { Component, OnInit, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SellerSizingService } from '../../services/seller-sizing.service';
import { ProductCategory } from '../../models/seller-sizing.models';
import { SizingOptionCardComponent } from '../../components/sizing-option-card/sizing-option-card.component';
import { SellerIconComponent } from '../../../shared/seller-icon/seller-icon.component';
import { SellerButtonComponent } from '../../../shared/seller-button/seller-button.component';

@Component({
  selector: 'app-step1-product-type',
  standalone: true,
  imports: [CommonModule, FormsModule, SizingOptionCardComponent, SellerIconComponent, SellerButtonComponent],
  templateUrl: './step1-product-type.html'
})
export class Step1ProductTypeComponent implements OnInit {
  readonly sizingService = inject(SellerSizingService);
  readonly productType = this.sizingService.productType;

  // Dropdown open states
  readonly isCategoryOpen = signal(false);
  readonly isSubcategoryOpen = signal(false);

  // Options for categories & dynamic subcategories
  readonly categories = ['Shirts', 'Pants', 'Dresses', 'Sweaters', 'Jackets', 'Shoes', 'Accessories', 'Outerwear'];

  readonly subcategoriesByCategory: Record<string, string[]> = {
    Shirts: ['Casual Shirts', 'Formal Shirts', 'T-Shirts', 'Polos', 'Flannels', 'Tank Tops'],
    Pants: ['Jeans', 'Trousers', 'Chinos', 'Cargo Pants', 'Joggers', 'Shorts'],
    Dresses: ['Maxi Dresses', 'Midi Dresses', 'Mini Dresses', 'Casual Dresses', 'Evening Gowns'],
    Sweaters: ['Cardigans', 'Pullover Sweaters', 'Hoodies', 'Sweatshirts', 'Turtlenecks'],
    Jackets: ['Blazers', 'Denim Jackets', 'Bomber Jackets', 'Coats', 'Parkas', 'Windbreakers'],
    Shoes: ['Sneakers', 'Boots', 'Sandals', 'Formal Shoes', 'Loafers', 'Running Shoes'],
    Accessories: ['Belts', 'Watches', 'Bags', 'Hats & Caps', 'Scarves', 'Jewelry'],
    Outerwear: ['Vests', 'Overcoats', 'Raincoats', 'Fleece Jackets', 'Ski Jackets']
  };

  ngOnInit(): void {
    const validSubs = this.availableSubcategories;
    const currentSub = this.productType().subcategory;
    if (!currentSub || !validSubs.includes(currentSub)) {
      this.sizingService.updateProductType({ subcategory: validSubs[0] });
    }
  }

  get availableSubcategories(): string[] {
    const cat = this.productType().category;
    return this.subcategoriesByCategory[cat] || ['Standard', 'Custom', 'Other'];
  }

  selectProductType(type: ProductCategory): void {
    this.sizingService.updateProductType({ productType: type });
  }

  onFieldChange(field: string, value: string): void {
    const update: any = { [field]: value };
    if (field === 'category') {
      const newSubs = this.subcategoriesByCategory[value] || ['Standard'];
      update.subcategory = newSubs[0];
    }
    this.sizingService.updateProductType(update);
  }

  toggleCategory(event: MouseEvent): void {
    event.stopPropagation();
    this.isSubcategoryOpen.set(false);
    this.isCategoryOpen.update(v => !v);
  }

  selectCategory(cat: string, event: MouseEvent): void {
    event.stopPropagation();
    this.onFieldChange('category', cat);
    this.isCategoryOpen.set(false);
  }

  toggleSubcategory(event: MouseEvent): void {
    event.stopPropagation();
    this.isCategoryOpen.set(false);
    this.isSubcategoryOpen.update(v => !v);
  }

  selectSubcategory(sub: string, event: MouseEvent): void {
    event.stopPropagation();
    this.onFieldChange('subcategory', sub);
    this.isSubcategoryOpen.set(false);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.isCategoryOpen.set(false);
    this.isSubcategoryOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.isCategoryOpen.set(false);
    this.isSubcategoryOpen.set(false);
  }

  downloadTemplate(): void {
    // Generates a sample CSV template for sellers
    const csvContent = 'data:text/csv;charset=utf-8,Size,Chest,Waist,Hips,Length\nXS,34,28,35,27\nS,36,30,37,28\nM,38,32,39,29\nL,40,34,41,30\nXL,42,36,43,31';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'sizing_chart_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

