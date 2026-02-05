import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'xp-subheader',
  templateUrl: './subheader.component.html',
  styleUrls: ['./subheader.component.css']
})
export class SubheaderComponent implements OnInit, OnDestroy {
  user: User | undefined;
  currentRoute: string = '';
  isPremiumUser: boolean = false;
  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private router: Router,
    private premiumService: PremiumService
  ) { }

  ngOnInit(): void {
    // Subscribe to user changes
    this.subscriptions.add(
      this.authService.user$.subscribe(user => {
        this.user = user;
        if (user) {
          this.checkPremiumStatus();
        } else {
          this.isPremiumUser = false;
          localStorage.removeItem('isPremiumUser');
        }
      })
    );

    // Subscribe to navigation events - only check if authenticated
    this.subscriptions.add(
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe((event: any) => {
          this.currentRoute = event.urlAfterRedirects;
          // Double-check user exists and has necessary properties
          if (this.user && this.isUserAuthenticated()) {
            this.checkPremiumStatus();
          }
        })
    );

    window.addEventListener('storage', () => {
      this.isPremiumUser = localStorage.getItem('isPremiumUser') === 'true';
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private isUserAuthenticated(): boolean {
    // Check if JWT token exists - add your specific logic
    const token = localStorage.getItem('jwt');
    return !!token && !!this.user;
  }

  checkPremiumStatus(): void {
    // Extra safety check before API call
    if (!this.isUserAuthenticated()) {
      this.isPremiumUser = false;
      localStorage.removeItem('isPremiumUser');
      return;
    }

    this.premiumService.getStatus().subscribe({
      next: status => {
        this.isPremiumUser = status;
        if (status) {
          localStorage.setItem('isPremiumUser', 'true');
        } else {
          localStorage.removeItem('isPremiumUser');
        }
      },
      error: () => {
        this.isPremiumUser = false;
        localStorage.removeItem('isPremiumUser');
      }
    });
  }

  onLogout(): void {
    this.authService.logout();
  }
}