import { Injectable } from '@angular/core';
import { BadgeService } from './badge.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { interval, Subscription } from 'rxjs';
import { switchMap, filter } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class BadgeNotificationService {
  private lastBadgeCount = 0;
  private pollSubscription?: Subscription;
  private userSubscription?: Subscription;
  private userId?: number;

  constructor(
    private badgeService: BadgeService,
    private toastService: ToastService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
  ) { }

  startMonitoring(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }

    this.userSubscription = this.authService.user$.subscribe(user => {
      if (user?.id) {
        if (this.userId !== user.id) {
          this.userId = user.id;
          this.initializeLastBadgeCount();
          setTimeout(() => this.startPolling(), 2000);
        }
      } else {
        this.stopPolling();
      }
    });
  }

  stopMonitoring(): void {
    this.stopPolling();
    
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
      this.userSubscription = undefined;
    }
  }

  private stopPolling(): void {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
      this.pollSubscription = undefined;
    }
    this.userId = undefined;
    this.lastBadgeCount = 0;
  }

  private initializeLastBadgeCount(): void {
    if (!this.userId) return;
    
    this.badgeService.getUserBestBadges(this.userId).subscribe({
      next: (badges) => {
        this.lastBadgeCount = badges.length;
      },
      error: (err) => {
        console.error('Error initializing badge count:', err);
        if (err.status === 401) {
          this.stopPolling();
        }
      }
    });
  }

  private startPolling(): void {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
    }

    if (!this.userId) return;

    this.pollSubscription = interval(3000).pipe(
      filter(() => !!this.userId),
      switchMap(() => this.badgeService.getUserBestBadges(this.userId!))
    ).subscribe({
      next: (badges) => {
        if (badges.length > this.lastBadgeCount) {
          const newBadges = badges.slice(this.lastBadgeCount);
          this.showMultipleBadgeNotifications(newBadges);
          this.lastBadgeCount = badges.length;
        }
      },
      error: (err) => {
        console.error('Error polling badges:', err);
        if (err.status === 401) {
          this.stopPolling();
        }
      }
    });
  }

  private showBadgeNotification(badgeName: string, imagePath: string): void {
    const imageUrl = this.badgeService.getFullImageUrl(imagePath);
    
    const message = `🎖️ Congratulations! You earned the "${badgeName}" badge!`;
    
    const snackBarRef = this.snackBar.open(message, 'View', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['streak-toast']
    });

    snackBarRef.onAction().subscribe(() => {
      this.router.navigate(['/profile']);
    });
  }

  private showMultipleBadgeNotifications(userBadges: any[]): void {
    userBadges.forEach((userBadge, index) => {
      if (userBadge.badge) {
        setTimeout(() => {
          this.showBadgeNotification(userBadge.badge.name, userBadge.badge.imagePath);
        }, index * 1000);
      }
    });
  }

  checkForNewBadges(): void {
    if (!this.userId) return;
    
    this.badgeService.getUserBestBadges(this.userId).subscribe({
      next: (badges) => {
        if (badges.length > this.lastBadgeCount) {
          const newBadges = badges.slice(this.lastBadgeCount);
          this.showMultipleBadgeNotifications(newBadges);
          this.lastBadgeCount = badges.length;
        }
      },
      error: (err) => console.error('Error checking badges:', err)
    });
  }
}