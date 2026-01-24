import { Injectable } from '@angular/core';
import { BadgeService } from './badge.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { interval, Subscription } from 'rxjs';
import { switchMap, filter } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class BadgeNotificationService {
  private lastBadgeCount = 0;
  private pollSubscription?: Subscription;
  private userId?: number;

  constructor(
    private badgeService: BadgeService,
    private toastService: ToastService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) { }

  startMonitoring(): void {
    this.authService.user$.pipe(
      filter(user => !!user)
    ).subscribe(user => {
      if (user?.id) {
        this.userId = user.id;
        this.initializeLastBadgeCount();
        this.startPolling();
      }
    });
  }

  stopMonitoring(): void {
    if (this.pollSubscription) {
      this.pollSubscription.unsubscribe();
    }
  }

  private initializeLastBadgeCount(): void {
    if (!this.userId) return;
    
    this.badgeService.getUserBestBadges(this.userId).subscribe({
      next: (badges) => {
        this.lastBadgeCount = badges.length;
      },
      error: (err) => console.error('Error initializing badge count:', err)
    });
  }

  private startPolling(): void {
    // Poll every 30 seconds
    this.pollSubscription = interval(30000).pipe(
      filter(() => !!this.userId),
      switchMap(() => this.badgeService.getUserBestBadges(this.userId!))
    ).subscribe({
      next: (badges) => {
        if (badges.length > this.lastBadgeCount) {
          const newBadges = badges.slice(this.lastBadgeCount);
          newBadges.forEach(userBadge => {
            if (userBadge.badge) {
              this.showBadgeNotification(userBadge.badge.name, userBadge.badge.imagePath);
            }
          });
          this.lastBadgeCount = badges.length;
        }
      },
      error: (err) => console.error('Error polling badges:', err)
    });
  }

  private showBadgeNotification(badgeName: string, imagePath: string): void {
    const imageUrl = this.badgeService.getFullImageUrl(imagePath);
    
    const message = `🎖️ Congratulations! You earned the "${badgeName}" badge!`;
    
    // Show snackbar with streak-toast styling
    this.snackBar.open(message, 'View', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['streak-toast']
    });
  }

  // Manual method to trigger badge check (can be called after specific actions)
  checkForNewBadges(): void {
    if (!this.userId) return;
    
    this.badgeService.getUserBestBadges(this.userId).subscribe({
      next: (badges) => {
        if (badges.length > this.lastBadgeCount) {
          const newBadges = badges.slice(this.lastBadgeCount);
          newBadges.forEach(userBadge => {
            if (userBadge.badge) {
              this.showBadgeNotification(userBadge.badge.name, userBadge.badge.imagePath);
            }
          });
          this.lastBadgeCount = badges.length;
        }
      },
      error: (err) => console.error('Error checking badges:', err)
    });
  }
}
