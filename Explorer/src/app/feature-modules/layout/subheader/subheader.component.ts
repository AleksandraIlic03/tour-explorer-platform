import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'xp-subheader',
  templateUrl: './subheader.component.html',
  styleUrls: ['./subheader.component.css']
})
export class SubheaderComponent implements OnInit {

  user: User | undefined;
  currentRoute: string = '';
  isPremiumUser: boolean = false;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.urlAfterRedirects;
        // Always check premium status on navigation
        this.isPremiumUser = localStorage.getItem('isPremiumUser') === 'true';
      });

    // Also check on storage event (for multi-tab)
    window.addEventListener('storage', () => {
      this.isPremiumUser = localStorage.getItem('isPremiumUser') === 'true';
    });
  }

  onLogout(): void {
    this.authService.logout();
  }
}
