import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { filter, map } from 'rxjs/operators';
import { ShoppingCartService } from '../../marketplace/shopping-cart/shopping-cart.service';
import { ProfileService } from '../../stakeholders/user-profile/profile.service';
import { Observable, Subscription } from 'rxjs';
import { PremiumService } from '../../stakeholders/services/premium.service';

@Component({
  selector: 'xp-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  user: User | undefined;
  profileImage$: Observable<string>;
  isPremiumUser: boolean = false;

  private premiumSubscription?: Subscription;

constructor(private authService: AuthService, private premiumService: PremiumService, private cartService: ShoppingCartService, private profileService: ProfileService) {}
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

      this.premiumSubscription = this.premiumService.getStatus().subscribe({
        next: res => this.isPremiumUser = res,
        error: () => this.isPremiumUser = false
      });
    });
  }

  ngOnDestroy(): void {
    this.premiumSubscription?.unsubscribe();
  }

  onLogout(): void {
    this.authService.logout();
  }

  toggleShoppingCart(): void {
    this.cartService.toggleCart();
  }
}
