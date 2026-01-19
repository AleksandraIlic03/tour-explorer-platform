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

  toggleWallet(): void {
    this.isOpen = !this.isOpen;
  }

  closeWallet(): void {
    this.isOpen = false;
  }

  openTransactions(event: Event): void {
    // prevent routerLink default behavior and close the wallet UI first
    event.preventDefault();
    event.stopPropagation();
    this.closeWallet();
    this.router.navigate(['/wallet/transactions']);
  }
}
