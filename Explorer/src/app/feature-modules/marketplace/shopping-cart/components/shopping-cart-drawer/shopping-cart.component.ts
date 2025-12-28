import { Component, OnInit } from '@angular/core';
import { ShoppingCart } from '../../model/shopping-cart.model';
import { ShoppingCartService } from '../../shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-shopping-cart',
  templateUrl: './shopping-cart.component.html',
  styleUrls: ['./shopping-cart.component.css']
})
export class ShoppingCartComponent implements OnInit {
  isOpen = false;
  cart: ShoppingCart | null = null;
  touristId: number;

  constructor(private router: Router, private cartService: ShoppingCartService, private authService: AuthService) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (user) {
        if (user.role != "tourist") return;
        this.touristId = user.id;
      }
    });

    this.cartService.cartState.subscribe(state => {
      this.isOpen = state;
      if (this.isOpen) this.loadCart();
    });
  }

  loadCart(): void {
    this.cartService.getOrCreateCart(this.touristId).subscribe({
      next: (cart) => { this.cart = cart; },
      error: (err) => { console.error(err); }
    });
    this.cart = { ...this.cart! };
  }

  toggleDrawer(): void {
    if (!this.isOpen) this.loadCart();
    this.cartService.toggleCart();
  }

  goToTours(): void {
    this.router.navigate(['/public/tours']);
    this.toggleDrawer();
  }

  checkout(): void {
    this.cartService.checkout(this.touristId).subscribe({
      next: (cart) => {
        this.toggleDrawer();
        this.router.navigate(['/my-tours']);
      },
      error: err => console.error('Checkout failed', err)
    });
  }
}