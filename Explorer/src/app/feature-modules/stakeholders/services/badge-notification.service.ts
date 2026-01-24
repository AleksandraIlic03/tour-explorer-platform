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
  private userId?: number;

  constructor(
    private badgeService: BadgeService,
    private toastService: ToastService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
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
    // Poll every 3 seconds for faster badge notifications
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
      error: (err) => console.error('Error polling badges:', err)
    });
  }

  private showBadgeNotification(badgeName: string, imagePath: string): void {
    const imageUrl = this.badgeService.getFullImageUrl(imagePath);
    
    const message = `🎖️ Congratulations! You earned the "${badgeName}" badge!`;
    
    // Show snackbar with streak-toast styling
    const snackBarRef = this.snackBar.open(message, 'View', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['streak-toast']
    });

    // Kada korisnik klikne na "View", vodi ga na profil
    snackBarRef.onAction().subscribe(() => {
      this.router.navigate(['/profile']);
    });
  }

  // Prikazuje više badge-ova sa delay-om između njih
  private showMultipleBadgeNotifications(userBadges: any[]): void {
    userBadges.forEach((userBadge, index) => {
      if (userBadge.badge) {
        // Dodaj delay od 2 sekunde između svakog badge-a
        setTimeout(() => {
          this.showBadgeNotification(userBadge.badge.name, userBadge.badge.imagePath);
        }, index * 1000);
      }
    });
  }

  // Manual method to trigger badge check (can be called after specific actions)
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

