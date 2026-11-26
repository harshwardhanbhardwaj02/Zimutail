import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SellerIconName =
  | 'video'
  | 'ruler'
  | 'minimize'
  | 'maximize'
  | 'sparkles'
  | 'check'
  | 'x'
  | 'menu'
  | 'more-vertical'
  | 'bell'
  | 'tag'
  | 'trending-up'
  | 'logo-mark'
  | 'download'
  | 'upload'
  | 'filter'
  | 'calendar'
  | 'chevron-down'
  | 'chevron-right'
  | 'arrow-right'
  | 'arrow-left'
  | 'search'
  | 'plus'
  | 'star'
  | 'shirt'
  | 'footprints'
  | 'watch'
  | 'mail'
  | 'phone'
  | 'map-pin'
  | 'box'
  | 'trash'
  | 'package'
  | 'file-text'
  | 'thumbs-up'
  | 'book-open'
  | 'check-circle'
  | 'tag-ruler';

@Component({
  selector: 'app-seller-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg
      [attr.viewBox]="getViewBox()"
      [attr.width]="size"
      [attr.height]="size"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="getStrokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      [class]="customClass"
      aria-hidden="true"
    >
      @switch (name) {
        @case ('video') {
          <path d="m22 8-6 4 6 4V8Z" />
          <rect width="14" height="12" x="2" y="6" rx="2" />
        }
        @case ('ruler') {
          <path d="M21.3 15.3C21.52 15.52 21.7 15.79 21.82 16.08C21.94 16.37 22.01 16.68 22.01 17C22.01 17.32 21.94 17.63 21.82 17.92C21.7 18.21 21.52 18.48 21.3 18.7L18.7 21.3C18.48 21.52 18.21 21.7 17.92 21.82C17.63 21.94 17.32 22.01 17 22.01C16.68 22.01 16.37 21.94 16.08 21.82C15.79 21.7 15.52 21.52 15.3 21.3L2.7 8.7C2.25 8.25 2 7.64 2 7C2 6.36 2.25 5.75 2.7 5.3L5.3 2.7C5.75 2.25 6.36 2 7 2C7.64 2 8.25 2.25 8.7 2.7L21.3 15.3Z" />
          <path d="M14.5 12.5L16.5 10.5" />
          <path d="M11.5 9.5L13.5 7.5" />
          <path d="M8.5 6.5L10.5 4.5" />
          <path d="M17.5 15.5L19.5 13.5" />
        }
        @case ('tag-ruler') {
          <path d="M21.3 15.3C21.52 15.52 21.7 15.79 21.82 16.08C21.94 16.37 22.01 16.68 22.01 17C22.01 17.32 21.94 17.63 21.82 17.92C21.7 18.21 21.52 18.48 21.3 18.7L18.7 21.3C18.48 21.52 18.21 21.7 17.92 21.82C17.63 21.94 17.32 22.01 17 22.01C16.68 22.01 16.37 21.94 16.08 21.82C15.79 21.7 15.52 21.52 15.3 21.3L2.7 8.7C2.25 8.25 2 7.64 2 7C2 6.36 2.25 5.75 2.7 5.3L5.3 2.7C5.75 2.25 6.36 2 7 2C7.64 2 8.25 2.25 8.7 2.7L21.3 15.3Z" />
          <path d="M14.5 12.5L16.5 10.5" />
          <path d="M11.5 9.5L13.5 7.5" />
          <path d="M8.5 6.5L10.5 4.5" />
          <path d="M17.5 15.5L19.5 13.5" />
        }
        @case ('minimize') {
          <polyline points="4 14 10 14 10 20" />
          <polyline points="20 10 14 10 14 4" />
          <line x1="14" y1="10" x2="21" y2="3" />
          <line x1="3" y1="21" x2="10" y2="14" />
        }
        @case ('maximize') {
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" y1="3" x2="14" y2="10" />
          <line x1="3" y1="21" x2="10" y2="14" />
        }
        @case ('sparkles') {
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        }
        @case ('check') {
          <polyline points="20 6 9 17 4 12" />
        }
        @case ('check-circle') {
          <circle cx="12" cy="12" r="10" />
          <polyline points="16 9 10 15 7 12" />
        }
        @case ('x') {
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        }
        @case ('menu') {
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="18" y2="18" />
        }
        @case ('more-vertical') {
          <circle cx="12" cy="12" r="1" fill="currentColor" />
          <circle cx="12" cy="5" r="1" fill="currentColor" />
          <circle cx="12" cy="19" r="1" fill="currentColor" />
        }
        @case ('bell') {
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        }
        @case ('tag') {
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <circle cx="7" cy="7" r=".5" fill="currentColor" />
        }
        @case ('trending-up') {
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        }
        @case ('logo-mark') {
          <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        }
        @case ('download') {
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" x2="12" y1="15" y2="3" />
        }
        @case ('upload') {
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" x2="12" y1="3" y2="15" />
        }
        @case ('filter') {
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        }
        @case ('calendar') {
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        }
        @case ('chevron-down') {
          <polyline points="6 9 12 15 18 9" />
        }
        @case ('chevron-right') {
          <polyline points="9 18 15 12 9 6" />
        }
        @case ('arrow-right') {
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        }
        @case ('arrow-left') {
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        }
        @case ('search') {
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        }
        @case ('plus') {
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        }
        @case ('star') {
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" stroke="none" />
        }
        @case ('shirt') {
          <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
        }
        @case ('footprints') {
          <path d="M2.6671 10.6663V9.07967C2.6671 7.66634 1.98043 6.99967 2.00043 5.33301C2.02043 3.51967 2.99376 1.33301 5.00043 1.33301C6.2471 1.33301 6.6671 2.53301 6.6671 3.66634C6.6671 5.73967 5.33376 7.43967 5.33376 9.45301V10.6663C5.33376 11.02 5.19329 11.3591 4.94324 11.6092C4.69319 11.8592 4.35405 11.9997 4.00043 11.9997C3.64681 11.9997 3.30767 11.8592 3.05762 11.6092C2.80757 11.3591 2.6671 11.02 2.6671 10.6663Z" />
          <path d="M13.334 13.3333V11.7467C13.334 10.3333 14.0207 9.66667 14.0007 8C13.9807 6.18667 13.0073 4 11.0007 4C9.75398 4 9.33398 5.2 9.33398 6.33333C9.33398 8.40667 10.6673 10.1067 10.6673 12.12V13.3333C10.6673 13.687 10.8078 14.0261 11.0578 14.2761C11.3079 14.5262 11.647 14.6667 12.0007 14.6667C12.3543 14.6667 12.6934 14.5262 12.9435 14.2761C13.1935 14.0261 13.334 13.687 13.334 13.3333Z" />
          <path d="M10.666 11.333H13.3327" />
          <path d="M2.66602 8.66699H5.33268" />
        }
        @case ('watch') {
          <circle cx="12" cy="12" r="6" />
          <polyline points="12 10 12 12 13 13" />
          <path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" />
          <path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" />
        }
        @case ('mail') {
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        }
        @case ('phone') {
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        }
        @case ('map-pin') {
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        }
        @case ('box') {
          <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        }
        @case ('trash') {
          <path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          <line x1="10" y1="11" x2="10" y2="17" />
          <line x1="14" y1="11" x2="14" y2="17" />
        }
        @case ('package') {
          <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        }
        @case ('file-text') {
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        }
        @case ('thumbs-up') {
          <path d="M7 10v12" />
          <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" />
        }
        @case ('book-open') {
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        }
      }
    </svg>
  `
})
export class SellerIconComponent {
  @Input({ required: true }) name!: SellerIconName;
  @Input() size: number = 20;
  @Input() strokeWidth: number = 2;
  @Input() customClass: string = '';

  getViewBox(): string {
    if (this.name === 'footprints') {
      return '0 0 16 16';
    }
    return '0 0 24 24';
  }

  getStrokeWidth(): number {
    if (this.name === 'footprints') {
      return Number((this.strokeWidth * (16 / 24)).toFixed(5));
    }
    return this.strokeWidth;
  }
}

