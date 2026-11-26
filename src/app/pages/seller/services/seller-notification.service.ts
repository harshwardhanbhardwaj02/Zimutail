import { Injectable, signal, computed } from '@angular/core';

export interface SellerNotification {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  type: 'order' | 'sizing' | 'system' | 'review';
}

@Injectable({
  providedIn: 'root'
})
export class SellerNotificationService {
  private readonly _notifications = signal<SellerNotification[]>([
    {
      id: 'notif-1',
      title: 'Sizing Guide Live',
      message: 'Classic Cotton T-Shirt sizing guide is now published and active.',
      timeAgo: '10 min ago',
      read: false,
      type: 'sizing'
    },
    {
      id: 'notif-2',
      title: 'New Customer Review',
      message: 'Emily T gave 5 stars: "The AI measurement was spot on! Fit perfectly."',
      timeAgo: '1 hour ago',
      read: false,
      type: 'review'
    },
    {
      id: 'notif-3',
      title: 'AI Fit Optimization',
      message: 'Recommendation to enable AI video measurement for Slim Fit Jeans.',
      timeAgo: '3 hours ago',
      read: false,
      type: 'system'
    }
  ]);

  readonly notifications = this._notifications.asReadonly();

  readonly unreadCount = computed(() => {
    return this._notifications().filter(n => !n.read).length;
  });

  markAsRead(id: string): void {
    this._notifications.update(list =>
      list.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  }

  markAllAsRead(): void {
    this._notifications.update(list =>
      list.map(n => ({ ...n, read: true }))
    );
  }

  clearNotification(id: string): void {
    this._notifications.update(list => list.filter(n => n.id !== id));
  }
}

