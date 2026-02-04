import { Component, OnInit } from '@angular/core';
import { WalletService, Wallet } from '../../marketplace/wallet.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-wallet',
  templateUrl: './wallet.component.html',
  styleUrls: ['./wallet.component.css']
})
export class WalletComponent implements OnInit {
  balance: number = 0;
  touristId: number | null = null;
  isOpen = false;
  loading = false;
  error: string | null = null;

  constructor(
    private walletService: WalletService,
    private authService: AuthService,
    private router: Router
  ) {}


  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (user && user.id) {
          this.touristId = user.id;
          if (user.role) {
            const role = user.role.toLowerCase();
            if (role === 'tourist') {
              this.loadWallet();
            } else if (role === 'author') {
              this.loadAuthorWallet();
            } else {
              // Do not call wallet for other roles to avoid 403 errors in console.
              this.loading = false;
              this.error = 'Wallet is available only for tourist/author users.';
            }
          }
        }
    });

    this.walletService.walletUpdate$.subscribe(() => {
      if (!this.touristId) return;
      const role = this.authService.user$.value?.role?.toLowerCase();
      if (role === 'author') {
        this.loadAuthorWallet();
      } else {
        this.loadWallet();
      }
    });
  }

  loadWallet(): void {
    if (!this.touristId) return;
    
    this.loading = true;
    this.error = null;
    
    this.walletService.getWallet(this.touristId).subscribe({
      next: (wallet: Wallet) => {
        this.balance = wallet.balance;
        this.loading = false;
      },
      error: (err: any) => {
        // If wallet doesn't exist yet, set balance to 0 instead of showing error
        if (err.status === 404) {
          this.balance = 0;
          this.error = null;
        } else {
          this.error = 'Failed to load wallet';
        }
        this.loading = false;
      }
    });
  }

  loadAuthorWallet(): void {
    if (!this.touristId) return;

    this.loading = true;
    this.error = null;

    this.walletService.getAuthorWallet(this.touristId).subscribe({
      next: (wallet: Wallet) => {
        this.balance = wallet.balance;
        this.loading = false;
      },
      error: (err: any) => {
        if (err.status === 404) {
          this.balance = 0;
          this.error = null;
        } else {
          this.error = 'Failed to load wallet';
        }
        this.loading = false;
      }
    });
  }

  toggleWallet(): void {
    this.isOpen = !this.isOpen;
  }

  closeWallet(): void {
    this.isOpen = false;
  }

  get badgeBalance(): string {
    if (this.balance > 99) return '99+';
    return Number(this.balance).toFixed(1).replace(/\.?0+$/, '');
  }

  openTransactions(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.closeWallet();
    this.router.navigate(['/wallet/transactions']);
  }
}
