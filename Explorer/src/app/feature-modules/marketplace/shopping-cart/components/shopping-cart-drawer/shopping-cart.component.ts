import { Component, OnInit } from '@angular/core';
import { ShoppingCart } from '../../model/shopping-cart.model';
import { ShoppingCartService } from '../../shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Router } from '@angular/router';
import { WalletService } from 'src/app/feature-modules/marketplace/wallet.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { NotificationService } from 'src/app/shared/notification/notification.service';
import { PaymentService } from 'src/app/feature-modules/marketplace/payment.service';

@Component({
  selector: 'app-shopping-cart',
  templateUrl: './shopping-cart.component.html',
  styleUrls: ['./shopping-cart.component.css']
})
export class ShoppingCartComponent implements OnInit {
  isOpen = false;
  cart: ShoppingCart | null = null;
  touristId: number;
  couponCode: string = '';
  isApplyingCoupon = false;

  constructor(
    private router: Router,
    private cartService: ShoppingCartService,
    private authService: AuthService,
    private walletService: WalletService,
    private toastService: ToastService,
    private notificationService: NotificationService,
    private paymentService: PaymentService
  ) { }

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
      error: () => {}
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

  applyCoupon(): void {
    if (!this.cart || !this.couponCode.trim()) return;
    
    this.isApplyingCoupon = true;
    
    this.cartService
      .applyCoupon(this.touristId, this.couponCode.trim())
      .subscribe({
        next: cart => {
          this.cart = cart;
          this.toastService.success('Coupon applied successfully.');
          this.couponCode = '';
          this.isApplyingCoupon = false;
        },
        error: err => {
          this.toastService.error(
            err?.error ?? 'Invalid or inapplicable coupon.'
          );
          this.isApplyingCoupon = false;
        }
      });
  }

  checkout(): void {
    if (!this.cart) return;

    this.walletService.getWallet(this.touristId).subscribe({
      next: wallet => {
        if (wallet.balance < this.cart!.total) {
          const need = (this.cart!.total - wallet.balance).toFixed(2);
          this.toastService.error(`Insufficient AC. You need ${need} AC.`);
          return;
        }

        this.cartService.checkout(this.touristId).subscribe({
          next: (cart) => {
            // update local purchased list
            const purchasedIds = cart.items.map(i => i.tourId);
            this.cartService.markPurchased(purchasedIds);

            // notify wallet update subscribers
            this.walletService.notifyWalletUpdate();

            // Proveri za nove badge-ove odmah
            setTimeout(() => {
              const badgeService = (window as any).badgeNotificationService;
              if (badgeService) badgeService.checkForNewBadges();
            }, 500);

            // create payment records and notifications for each purchased tour (fire-and-forget)
            cart.items.forEach(item => {
              // create payment record
              this.paymentService.create({
                touristId: this.touristId,
                tourId: item.tourId,
                price: item.itemPrice.finalPrice
              }).subscribe();

              // create notification
              this.notificationService.create({
                userId: this.touristId,
                type: 'info',
                title: 'New tour in collection',
                message: `Tour "${item.tourName}" has been added to your collection.`,
                isRead: false,
                tourId: item.tourId,
                actionUrl: '/my-tours'
              }).subscribe();
            });

            this.toastService.info('Purchase successful — new tours added to your collection.');
            this.toggleDrawer();
            this.router.navigate(['/my-tours']);
          },
          error: err => {
            this.toastService.error('Error during purchase. Please try again.');
          }
        });
      },
      error: err => {
        this.toastService.error('Unable to check wallet balance.');
      }
    });
  }
}