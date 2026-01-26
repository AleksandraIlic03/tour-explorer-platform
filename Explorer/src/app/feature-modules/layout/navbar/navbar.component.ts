import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ShoppingCartService } from '../../marketplace/shopping-cart/shopping-cart.service';

@Component({
  selector: 'xp-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  user: User | undefined;
  isPremiumUser: boolean = false;

constructor(private authService: AuthService, private router: Router, private cartService: ShoppingCartService) {}
currentRoute: string = '';

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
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
