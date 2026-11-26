import { Component, OnInit, AfterViewInit, OnDestroy, HostListener, Output, EventEmitter, ElementRef, ViewChild, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProfileService, Profile } from '../../../core/services/profile.service';
import { Subscription } from 'rxjs';

export type DashboardTab = 'ai' | 'manual' | 'sellers';

@Component({
  selector: 'app-subnav',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './subnav.html'
})
export class SubnavComponent implements OnInit, AfterViewInit, OnDestroy {
  members: Profile[] = [];
  selectedMemberId = 'primary';
  selectedMemberIndex = 0;
  @Input() activeTab: DashboardTab = 'ai';
  isMobileMenuOpen = false;
  canScrollLeft = false;
  canScrollRight = false;

  @ViewChild('memberScroller') memberScroller!: ElementRef;

  @Output() tabChange = new EventEmitter<DashboardTab>();

  private subscriptions = new Subscription();

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    this.subscriptions.add(
      this.profileService.members$.subscribe(members => {
        this.members = members;
        setTimeout(() => {
          this.centerSelectedMember(false);
          this.updateArrowStates();
        }, 50);
      })
    );

    this.subscriptions.add(
      this.profileService.selectedMember$.subscribe(member => {
        if (member) {
          this.selectedMemberId = member.id;
          setTimeout(() => {
            this.centerSelectedMember(true);
            this.updateArrowStates();
          }, 50);
        }
      })
    );
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.centerSelectedMember(false);
      this.updateArrowStates();
    }, 100);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.centerSelectedMember(false);
    this.updateArrowStates();
  }

  isMobile(): boolean {
    return typeof window !== 'undefined' && window.innerWidth < 1024;
  }

  centerSelectedMember(smooth: boolean = true): void {
    if (!this.memberScroller?.nativeElement) return;

    const container = this.memberScroller.nativeElement;
    const index = this.members.findIndex(m => m.id === this.selectedMemberId);
    if (index === -1) return;

    const cards = container.children;
    const selectedCard = cards[index] as HTMLElement;
    if (!selectedCard) return;

    if (this.isMobile()) {
      const cardRect = selectedCard.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const diff = (cardRect.left + cardRect.width / 2) - (containerRect.left + containerRect.width / 2);

      if (Math.abs(diff) > 2) {
        container.scrollBy({
          left: diff,
          behavior: smooth ? 'smooth' : 'auto'
        });
      }
    } else {
      // Desktop: ensure selected member is in full view
      const cardRect = selectedCard.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (index === 0) {
        if (container.scrollLeft > 0) {
          container.scrollTo({ left: 0, behavior: smooth ? 'smooth' : 'auto' });
          setTimeout(() => this.updateArrowStates(), 300);
        }
      } else if (index === this.members.length - 1 && cardRect.right > containerRect.right) {
        container.scrollTo({
          left: container.scrollWidth - container.clientWidth,
          behavior: smooth ? 'smooth' : 'auto'
        });
        setTimeout(() => this.updateArrowStates(), 300);
      } else if (cardRect.left < containerRect.left) {
        const diff = cardRect.left - containerRect.left;
        container.scrollBy({ left: diff, behavior: smooth ? 'smooth' : 'auto' });
        setTimeout(() => this.updateArrowStates(), 300);
      } else if (cardRect.right > containerRect.right) {
        const diff = cardRect.right - containerRect.right;
        container.scrollBy({ left: diff, behavior: smooth ? 'smooth' : 'auto' });
        setTimeout(() => this.updateArrowStates(), 300);
      }
    }
  }

  updateArrowStates(): void {
    if (this.isMobile()) {
      const currentIndex = this.members.findIndex(m => m.id === this.selectedMemberId);
      this.canScrollLeft = currentIndex > 0;
      this.canScrollRight = currentIndex >= 0 && currentIndex < this.members.length - 1;
    } else {
      if (!this.memberScroller?.nativeElement) {
        this.canScrollLeft = false;
        this.canScrollRight = false;
        return;
      }
      const container = this.memberScroller.nativeElement;
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 5) {
        this.canScrollLeft = false;
        this.canScrollRight = false;
      } else {
        this.canScrollLeft = container.scrollLeft > 5;
        this.canScrollRight = container.scrollLeft < maxScrollLeft - 5;
      }
    }
  }

  onScrollerScroll(): void {
    if (!this.isMobile()) {
      this.updateArrowStates();
    }
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    document.body.style.overflow = this.isMobileMenuOpen ? 'hidden' : '';
    if (this.isMobileMenuOpen) {
      setTimeout(() => {
        this.centerSelectedMember(false);
        this.updateArrowStates();
      }, 150);
    }
  }

  selectMember(id: string, closeMenu: boolean = true) {
    this.selectedMemberId = id;
    this.centerSelectedMember(true);
    this.updateArrowStates();
    this.profileService.selectMember(id);
    if (closeMenu) {
      this.isMobileMenuOpen = false;
      document.body.style.overflow = '';
    }
  }

  selectTab(tab: DashboardTab) {
    this.activeTab = tab;
    this.tabChange.emit(tab);
    this.isMobileMenuOpen = false;
    document.body.style.overflow = '';
  }

  scrollMembers(direction: 'left' | 'right') {
    if (this.isMobile()) {
      const currentIndex = this.members.findIndex(m => m.id === this.selectedMemberId);
      if (direction === 'left' && this.canScrollLeft && currentIndex > 0) {
        this.selectMember(this.members[currentIndex - 1].id, false);
      } else if (direction === 'right' && this.canScrollRight && currentIndex < this.members.length - 1) {
        this.selectMember(this.members[currentIndex + 1].id, false);
      }
      return;
    }

    if (!this.memberScroller) return;
    const container = this.memberScroller.nativeElement;
    const firstBtn = container.firstElementChild as HTMLElement;
    const scrollAmount = firstBtn ? (firstBtn.offsetWidth + 12) : 160;

    if (direction === 'right') {
      if (this.canScrollRight) {
        container.scrollBy({
          left: scrollAmount,
          behavior: 'smooth'
        });
        setTimeout(() => this.updateArrowStates(), 300);
      }
    } else {
      if (this.canScrollLeft) {
        container.scrollBy({
          left: -scrollAmount,
          behavior: 'smooth'
        });
        setTimeout(() => this.updateArrowStates(), 300);
      }
    }
  }
}
