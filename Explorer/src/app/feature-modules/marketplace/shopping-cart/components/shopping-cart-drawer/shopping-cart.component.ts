import { Component, OnInit } from '@angular/core';
import { ShoppingCart } from '../../model/shopping-cart.model';
import { ShoppingCartService } from '../../shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Router } from '@angular/router';
import { WalletService } from 'src/app/feature-modules/marketplace/wallet.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { NotificationService } from 'src/app/shared/notification/notification.service';
import { PaymentService } from 'src/app/feature-modules/marketplace/payment.service';
import { GiftsService } from 'src/app/feature-modules/marketplace/gifts.service';
import { ProfileService } from 'src/app/feature-modules/stakeholders/user-profile/profile.service';

@Component({
  selector: 'app-shopping-cart',
  templateUrl: './shopping-cart.component.html',
  styleUrls: ['./shopping-cart.component.css']
})
export class ShoppingCartComponent implements OnInit {
  isOpen = false;
  cart: ShoppingCart | null = null;
  touristId!: number;
  couponCode: string = '';
  isApplyingCoupon = false;

  constructor(
    private router: Router,
    private cartService: ShoppingCartService,
    private authService: AuthService,
    private walletService: WalletService,
    private toastService: ToastService,
    private notificationService: NotificationService,
    private paymentService: PaymentService,
    private giftsService: GiftsService,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (!user || user.role !== 'tourist') return;
      this.touristId = user.id;
    });

    this.cartService.cartState.subscribe(state => {
      this.isOpen = state;
      if (this.isOpen) this.loadCart();
    });
  }

  loadCart(): void {
    this.cartService.getOrCreateCart(this.touristId).subscribe({
      next: cart => {
        this.cart = cart;

        (this.cart.items || []).forEach(item => {
          try {
            const recipientId = (item as any).recipientId as number | undefined;
            if (recipientId && recipientId > 0) {
              item.isGift = true;
              item.giftRecipients = [{ id: recipientId, name: null }];

              this.profileService.getPublicProfile(recipientId).subscribe({
                next: p => {
                  item.giftRecipients![0].name =
                    `${p.name || ''}${p.surname ? ' ' + p.surname : ''}`.trim() || 'Friend';
                },
                error: () => {
                  item.giftRecipients![0].name = 'Friend';
                }
              });
            }
          } catch { /* ignore */ }
        });
      },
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

    this.cartService.applyCoupon(this.touristId, this.couponCode.trim()).subscribe({
      next: cart => {
        this.cart = cart;
        this.toastService.success('Coupon applied successfully.');
        this.couponCode = '';
        this.isApplyingCoupon = false;
      },
      error: err => {
        this.toastService.error(err?.error ?? 'Invalid or inapplicable coupon.');
        this.isApplyingCoupon = false;
      }
    });
  }

  checkout(): void {
    if (!this.cart) return;

    const currentItems = this.cart.items || [];
    const nonGiftTourIds = currentItems
      .filter(i => !(i as any).recipientId)
      .map(i => i.tourId);

    this.walletService.getWallet(this.touristId).subscribe({
      next: wallet => {
        if (wallet.balance < this.cart!.total) {
          const need = (this.cart!.total - wallet.balance).toFixed(2);
          this.toastService.error(`Insufficient AC. You need ${need} AC.`);
          return;
        }

        this.cartService.checkout(this.touristId).subscribe({
          next: () => {
            this.cartService.markPurchased(nonGiftTourIds);
            this.walletService.notifyWalletUpdate();

            setTimeout(() => {
              const badgeService = (window as any).badgeNotificationService;
              if (badgeService) badgeService.checkForNewBadges();
            }, 500);

            currentItems.forEach(item => {

              this.paymentService.create({
                touristId: this.touristId,
                tourId: item.tourId,
                price: item.itemPrice.finalPrice
              }).subscribe();

              if (!(item as any).recipientId) {
                this.notificationService.create({
                  userId: this.touristId,
                  type: 'info',
                  title: 'New tour in collection',
                  message: `Tour "${item.tourName}" has been added to your collection.`,
                  isRead: false,
                  tourId: item.tourId,
                  actionUrl: '/public/tours'
                }).subscribe();
              }
            });

            this.toastService.info('Purchase successful — new tours added to your collection.');
            this.toggleDrawer();

            // clear saved gift recipients
            try {
              currentItems.forEach(item => {
                try {
                  localStorage.removeItem(`last_gift_recipient_${item.tourId}`);
                } catch {}
              });
              localStorage.removeItem('last_gift_recipient_global');
            } catch {}

            this.router.navigate(['/public/tours']);
          },
          error: err => {
            const status = err?.status;
            const backendMsg =
              err?.error?.message || JSON.stringify(err?.error || '') || err?.message || '';

            const isOwnership =
              status === 409 ||
              /already (?:has|owns)|already owned|purchase token already exists/i.test(backendMsg);

            this.toastService.error(
              isOwnership
                ? 'User already owns this tour.'
                : 'Error during purchase. Please try again.'
            );
          }
        });
      },
      error: () => {
        this.toastService.error('Unable to check wallet balance.');
      }
    });
  }
}
