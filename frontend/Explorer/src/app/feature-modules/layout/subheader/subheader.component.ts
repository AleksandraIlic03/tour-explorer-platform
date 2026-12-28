import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';

@Component({
  selector: 'xp-subheader',
  templateUrl: './subheader.component.html',
  styleUrls: ['./subheader.component.css']
})
export class SubheaderComponent implements OnInit {
  user: User | undefined;
  currentRoute: string = '';
  isPremiumUser: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private premiumService: PremiumService
  ) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
      this.checkPremiumStatus();
    });

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.urlAfterRedirects;
        this.checkPremiumStatus();
      });

    window.addEventListener('storage', () => {
      this.isPremiumUser = localStorage.getItem('isPremiumUser') === 'true';
    });
  }

  checkPremiumStatus(): void {
    if (this.router.url.includes('login') || this.router.url.includes('register')) {
      this.isPremiumUser = false;
      return;
    }
    if (!this.user || !this.user.id) {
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