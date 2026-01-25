import { Component, Input, OnInit } from '@angular/core';
import { PremiumService } from '../../services/premium.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-premium',
  templateUrl: './premium-details.component.html',
  styleUrls: ['./premium-details.component.css']
})
export class PremiumComponent implements OnInit {

  @Input() isPremium = false;

  price = 50;
  validityDays = 30;

  user: User | undefined;

  constructor(
    private toastService: ToastService,
    private premiumService: PremiumService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });

    this.refreshStatus();
  }

  refreshStatus(): void {
    this.premiumService.getStatus().subscribe({
      next: status => {
        this.isPremium = status;
        console.log('premium', status);
      },
      error: err => console.error('Failed to get premium status', err)
    });
  }

  onPurchase(): void {
  this.premiumService.purchase().subscribe({
    next: () => {
      this.isPremium = true;
      this.toastService.success('Premium purchased successfully.');
    },
    error: (err) => {
      this.toastService.error(err?.error?.text ?? 'Failed to purchase Premium. Please try again.');
    }
  });
}

onExtend(): void {
  this.premiumService.extend().subscribe({
    next: () => {
      this.toastService.info('Premium extended for 30 days.');
    },
    error: (err) => {
      this.toastService.error(err?.error?.text ?? 'Failed to extend Premium. Please try again.');
    }
  });
}

onCancel(): void {
  this.premiumService.cancel().subscribe({
    next: () => {
      this.isPremium = false;
      this.toastService.info('Premium cancelled.');
    },
    error: (err) => {
      this.toastService.error(err?.error?.text ?? 'Failed to cancel Premium. Please try again.');
    }
  });
}

}
