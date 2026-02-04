import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SponsorshipService, TourSponsorship, SponsorshipOption } from '../../services/sponsorship.service';
import { WalletService } from 'src/app/feature-modules/marketplace/wallet.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { ConfirmService } from 'src/app/shared/toasts/confirm.service';
import { NotificationService } from 'src/app/shared/notification/notification.service';

@Component({
  selector: 'app-sponsorship-purchase',
  templateUrl: './sponsorship-purchase.component.html',
  styleUrls: ['./sponsorship-purchase.component.css']
})
export class SponsorshipPurchaseComponent implements OnInit {
  tourId!: number;
  authorId!: number;
  loading = true;
  purchasing = false;
  currentSponsorship: TourSponsorship | null = null;
  walletBalance = 0;

  pricingOptions: SponsorshipOption[] = [
    { durationDays: 7, price: 50 },
    { durationDays: 14, price: 100 },
    { durationDays: 30, price: 200 }
  ];

  selectedDuration = 7;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sponsorshipService: SponsorshipService,
    private walletService: WalletService,
    private authService: AuthService,
    private toastService: ToastService,
    private confirmService: ConfirmService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.tourId = Number(this.route.snapshot.paramMap.get('id'));
    this.authorId = this.authService.user$.value.id;
    this.loadData();
  }

  private loadData(): void {
    this.loading = true;

    this.walletService.getAuthorWallet(this.authorId).subscribe({
      next: (wallet) => {
        this.walletBalance = wallet.balance;
      },
      error: () => {
        this.walletBalance = 0;
      }
    });

    this.sponsorshipService.getSponsorshipStatus(this.tourId).subscribe({
      next: (sponsorship) => {
        this.currentSponsorship = sponsorship;
        this.loading = false;
      },
      error: () => {
        this.currentSponsorship = null;
        this.loading = false;
      }
    });
  }

  get selectedPrice(): number {
    return this.pricingOptions.find(o => o.durationDays === this.selectedDuration)?.price ?? 0;
  }

  get hasInsufficientFunds(): boolean {
    return this.walletBalance < this.selectedPrice;
  }

  selectDuration(days: number): void {
    this.selectedDuration = days;
  }

  async buySponsorship(): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Confirm Sponsorship',
      message: `Are you sure you want to sponsor this tour for ${this.selectedDuration} days? This will deduct ${this.selectedPrice} AC from your wallet.`,
      confirmText: 'Yes',
      cancelText: 'No'
    });

    if (!confirmed) return;

    this.purchasing = true;

    this.sponsorshipService.purchaseSponsorship(this.tourId, this.selectedDuration).subscribe({
      next: (sponsorship) => {
        this.currentSponsorship = sponsorship;
        this.walletBalance -= this.selectedPrice;
        this.purchasing = false;

        this.walletService.notifyWalletUpdate();

        this.notificationService.create({
          userId: this.authorId,
          type: 'info',
          title: 'Sponsorship Purchased',
          message: `Your tour has been sponsored for ${sponsorship.durationDays} days. It will appear at the top of Explore Tours until ${new Date(sponsorship.endDate).toLocaleDateString()}.`,
          isRead: false,
          actionUrl: `/tours/${this.tourId}/sponsor`
        }).subscribe();

        this.toastService.success(`Sponsorship purchased! Your tour is now sponsored for ${sponsorship.durationDays} days.`);
      },
      error: (err) => {
        this.purchasing = false;
        const msg = err?.error?.message || 'Failed to purchase sponsorship.';
        this.toastService.error(msg);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/tours']);
  }
}
