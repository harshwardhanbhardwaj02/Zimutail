import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SellerHeaderComponent } from './seller-header/seller-header.component';
import { SellerFooterComponent } from './seller-footer/seller-footer.component';

@Component({
  selector: 'app-seller-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SellerHeaderComponent, SellerFooterComponent],
  templateUrl: './seller-layout.html'
})
export class SellerLayoutComponent {}

