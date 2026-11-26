import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SellerIconComponent } from '../../shared/seller-icon/seller-icon.component';

@Component({
  selector: 'app-seller-footer',
  standalone: true,
  imports: [CommonModule, RouterModule, SellerIconComponent],
  templateUrl: './seller-footer.html'
})
export class SellerFooterComponent {
  currentYear = new Date().getFullYear();
}

