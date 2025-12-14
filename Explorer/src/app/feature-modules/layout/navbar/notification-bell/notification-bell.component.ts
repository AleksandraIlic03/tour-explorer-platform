import { Component, OnInit, OnDestroy } from '@angular/core';
import { NotificationService } from 'src/app/shared/notification/notification.service';
import { Notification } from 'src/app/shared/model/notification.model';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'xp-notification-bell',
  templateUrl: './notification-bell.component.html',
  styleUrls: ['./notification-bell.component.css']
})
export class NotificationBellComponent implements OnInit, OnDestroy {
  unreadCount: number = 0;
  notifications: Notification[] = [];
  showDropdown: boolean = false;
  private refreshSubscription?: Subscription;

  constructor(
    private notificationService: NotificationService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadUnreadCount();
    // Osvežavanje svakih 10 sekundi
    this.refreshSubscription = interval(10000)
      .pipe(switchMap(() => this.notificationService.getMyUnreadCount()))
      .subscribe(count => this.unreadCount = count);
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  loadUnreadCount(): void {
    this.notificationService.getMyUnreadCount().subscribe(count => {
      this.unreadCount = count;
    });
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
    if (this.showDropdown) {
      this.loadNotifications();
    }
  }

  loadNotifications(): void {
    this.notificationService.getMyUnreadNotifications().subscribe(notifications => {
      this.notifications = notifications.slice(0, 5); // Prikazujemo prvih 5
    });
  }

  onNotificationClick(notification: Notification): void {
    // Označavamo kao pročitanu
    this.notificationService.markAsRead(notification.id).subscribe(() => {
      this.loadUnreadCount();
      this.showDropdown = false;
      
      // Navigacija na actionUrl
      if (notification.actionUrl) {
        this.router.navigate([notification.actionUrl]);
      }
    });
  }

  markAllAsRead(): void {
    const markPromises = this.notifications.map(notification => 
      this.notificationService.markAsRead(notification.id).toPromise()
    );
    
    Promise.all(markPromises).then(() => {
      this.loadUnreadCount();
      this.loadNotifications();
      
      // Ako smo na stranici notifikacija, osveži je
      if (this.router.url === '/notifications') {
        window.location.reload();
      }
    });
  }

  deleteNotification(notification: Notification, event: Event): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this notification?')) {
      const wasUnread = !notification.isRead;
      this.notificationService.delete(notification.id).subscribe(() => {
        // Uklanjamo notifikaciju iz liste
        this.notifications = this.notifications.filter(n => n.id !== notification.id);
        // Odmah ažuriraj badge ako je bila nepročitana
        if (wasUnread && this.unreadCount > 0) {
          this.unreadCount--;
        }
        // I ponovo učitaj sa servera da budeš siguran
        setTimeout(() => this.loadUnreadCount(), 200);
      });
    }
  }

  markAsRead(notification: Notification, event: Event): void {
    event.stopPropagation();
    this.notificationService.markAsRead(notification.id).subscribe(() => {
      notification.isRead = true;
      // Odmah ažuriraj badge
      if (this.unreadCount > 0) {
        this.unreadCount--;
      }
      // I ponovo učitaj sa servera da budeš siguran
      setTimeout(() => this.loadUnreadCount(), 200);
    });
  }

  viewAllNotifications(): void {
    this.showDropdown = false;
    this.router.navigate(['/notifications']);
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'ProblemReported': return 'warning';
      case 'CommentAdded': return 'comment';
      case 'DeadlineSet': return 'schedule';
      case 'TourClosed': return 'cancel';
      case 'ProblemStatusChanged': return 'sync';
      default: return 'notifications';
    }
  }

  getTimeAgo(createdAt: Date): string {
    const now = new Date();
    const created = new Date(createdAt);
    const diffMs = now.getTime() - created.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return created.toLocaleDateString();
  }
}
