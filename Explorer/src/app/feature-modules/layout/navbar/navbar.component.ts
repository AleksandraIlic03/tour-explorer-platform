import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router, NavigationEnd } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { ShoppingCartService } from '../../marketplace/shopping-cart/shopping-cart.service';
import { ProfileService } from '../../stakeholders/user-profile/profile.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'xp-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  user: User | undefined;
  profileImage$: Observable<string>;
  isPremiumUser: boolean = false;

constructor(private authService: AuthService, private router: Router, private cartService: ShoppingCartService, private profileService: ProfileService) {}
currentRoute: string = '';

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;

      if (!this.user || !this.user.id || this.user.id === 0 || this.user.role === 'administrator') return;

      this.profileImage$ = this.profileService.getProfile(this.user.id).pipe(
        map(profile =>
          this.profileService.getFullImageUrl(
            profile.profileImagePath || profile.profileImageBase64 || ''
          )
        )
      );

    });

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.urlAfterRedirects;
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

  toggleShoppingCart(): void {
    this.cartService.toggleCart();
  }
}
