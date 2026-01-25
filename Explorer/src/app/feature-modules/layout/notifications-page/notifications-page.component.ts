import { Component, OnInit } from '@angular/core';
import { NotificationService } from 'src/app/shared/notification/notification.service';
import { Notification } from 'src/app/shared/model/notification.model';
import { Router } from '@angular/router';
import { NotificationAttachmentsService } from 'src/app/shared/notification/notification-attachments.service';

@Component({
  selector: 'xp-notifications-page',
  templateUrl: './notifications-page.component.html',
  styleUrls: ['./notifications-page.component.css']
})
export class NotificationsPageComponent implements OnInit {
  notifications: Notification[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  loading: boolean = false;
  resourceInfoCache: Map<string, any> = new Map();

  constructor(
    private notificationService: NotificationService,
    private attachmentService: NotificationAttachmentsService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.notificationService.getMyNotifications(this.currentPage, this.pageSize).subscribe(
      result => {
        this.notifications = result.results;
        this.totalCount = result.totalCount;
        this.loading = false;
      },
      error => {
        this.loading = false;
      }
    );
  }

  onNotificationClick(notification: Notification): void {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe(() => {
        notification.isRead = true;
        this.navigateToNotificationTarget(notification);
      });
    } else {
      this.navigateToNotificationTarget(notification);
    }
  }

  private navigateToNotificationTarget(notification: Notification): void {
    const title = (notification.title || '').toLowerCase();
    const msg = (notification.message || '').toLowerCase();
    const type = (notification.type || '').toLowerCase();


    if (title.includes('new tour') || msg.includes('added to your collection') || msg.includes('added to your collection.')) {
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => this.router.navigate(['/my-tours']));
      return;
    }

    const looksLikeGift = type.includes('gift') || /gift/i.test(msg) || /poklon/i.test(msg);

   
    if (looksLikeGift) {
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => this.router.navigate(['/my-tours']));
      return;
    }

 
    if (notification.tourId) {
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => this.router.navigate(['/public/tours', notification.tourId]));
      return;
    }
    if (notification.clubId) {
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate(['/clubs/details', notification.clubId]);
      });
    } else if (notification.actionUrl) {
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate([notification.actionUrl]);
      });
    }
  }

  markAsRead(notification: Notification): void {
    this.notificationService.markAsRead(notification.id).subscribe(() => {
      notification.isRead = true;
    });
  }

  markAsUnread(notification: Notification): void {
    this.notificationService.markAsUnread(notification.id).subscribe(() => {
      notification.isRead = false;
    });
  }

  deleteNotification(notification: Notification, event: Event): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this notification?')) {
      this.notificationService.delete(notification.id).subscribe(() => {
        this.loadNotifications();
      });
    }
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadNotifications();
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'ProblemReported': return 'warning';
      case 'CommentAdded': return 'comment';
      case 'NewMessage': return 'email';
      case 'DeadlineSet': return 'schedule';
      case 'TourClosed': return 'cancel';
      case 'ProblemStatusChanged': return 'sync';
      default: return 'notifications';
    }
  }

  getNotificationColor(type: string): string {
    switch(type) {
      case 'ProblemReported': return '#ff9800';
      case 'CommentAdded': return '#2196f3';
      case 'NewMessage': return '#7E57C2';
      case 'DeadlineSet': return '#f44336';
      case 'TourClosed': return '#9e9e9e';
      case 'ProblemStatusChanged': return '#4caf50';
      default: return '#51abbb';
    }
  }

  getResourceLink(tourId?: number, blogId?: number): string {
    return this.attachmentService.getResourceLink(tourId, blogId);
  }

  getResourceInfo(tourId?: number, blogId?: number): any {
    if (!tourId && !blogId) return null;
      
    const key = tourId ? `Tour-${tourId}` : `BlogPost-${blogId}`;
    if(!this.resourceInfoCache.get(key))
      this.attachmentService.getResourceInfo(tourId, blogId).subscribe(info =>
        this.resourceInfoCache.set(key, info)
      );

    return this.resourceInfoCache.get(key) || { name: 'Loading...', type: tourId ? 'Tour' : 'Blog Post' };
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }
}
