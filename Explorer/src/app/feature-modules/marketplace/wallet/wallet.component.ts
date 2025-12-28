import { Component, OnInit } from '@angular/core';
import { WalletService, Wallet } from '../../marketplace/wallet.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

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
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (user && user.id) {
        this.touristId = user.id;
        console.log('Wallet: Loading for tourist ID:', this.touristId);
        this.loadWallet();
      }
    });

    // Subscribe to wallet updates
    this.walletService.walletUpdate$.subscribe(() => {
      if (this.touristId) {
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
        console.log('Wallet loaded:', wallet);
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
        console.log('Wallet error:', err);
      }
    });
  }

  toggleWallet(): void {
    this.isOpen = !this.isOpen;
  }

  closeWallet(): void {
    this.isOpen = false;
  }
}
