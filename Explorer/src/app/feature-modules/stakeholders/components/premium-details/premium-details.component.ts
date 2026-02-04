import { Component, Input, OnInit } from '@angular/core';
import { PremiumService } from '../../services/premium.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router } from '@angular/router';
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
    private premiumService: PremiumService,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}
  onExplore(): void {
    this.router.navigate(['/home']);
  }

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
        if (status) {
          localStorage.setItem('isPremiumUser', 'true');
        } else {
          localStorage.removeItem('isPremiumUser');
        }
      },
      error: err => console.error('Failed to get premium status', err)
    });
  }

  onPurchase(): void {
    this.premiumService.purchase().subscribe({
      next: () => {
        this.refreshStatus();
        localStorage.setItem('isPremiumUser', 'true');
        window.location.reload();
      },
      error: (err) => {
        const msg = err?.error || 'Not enough coins for premium purchase';
        this.toastService.error(msg);
      }
    });
  }

  onExtend(): void {
    this.premiumService.extend().subscribe({
      next: () => this.refreshStatus(),
      error: (err) => {
        const msg = err?.error || 'Not enough coins for premium extension';
        this.toastService.error(msg);
      }
    });
  }

  onCancel(): void {
    this.premiumService.cancel().subscribe({
      next: () => {
        this.refreshStatus();
        window.location.reload();
      }
    });
  }
}
