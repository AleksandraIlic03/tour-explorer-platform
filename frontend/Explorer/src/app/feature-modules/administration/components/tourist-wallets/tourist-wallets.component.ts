import { Component, OnInit } from '@angular/core';
import { AdministrationService } from '../../services/administration.service';
import { WalletUser } from '../../models/wallet-user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { environment } from 'src/env/environment';
import { MatDialog } from '@angular/material/dialog';
import { AddCreditDialogComponent } from './add-credit-dialog.component';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-tourist-wallets',
  templateUrl: './tourist-wallets.component.html',
  styleUrls: ['./tourist-wallets.component.css']
})
export class TouristWalletsComponent implements OnInit {
  tourists: WalletUser[] = [];
  isLoading: boolean = false;
  user: { role: string } | null = null;

  constructor(
    private administrationService: AdministrationService,
    private authService: AuthService,
    private dialog: MatDialog,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
    this.loadTourists();
  }

  loadTourists(): void {
    this.isLoading = true;
    this.administrationService.getAllTourists().subscribe({
      next: (result: WalletUser[]) => {
        this.tourists = result;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
      }
    });
  }

  onAddCredit(tourist: WalletUser): void {
    const dialogRef = this.dialog.open(AddCreditDialogComponent, {
      width: '350px',
      data: { fullName: tourist.fullName }
    });

    dialogRef.afterClosed().subscribe((amount: number) => {
      if (amount === undefined || amount === null || isNaN(amount) || amount <= 0) {
        return;
      }
      this.administrationService.creditToTourist(tourist.id, amount).subscribe({
        next: () => {
          this.toastService.success(`Successfully added ${amount} AC to ${tourist.fullName}'s wallet`);
          this.loadTourists();
        },
        error: (err) => {
          this.toastService.error('Failed to add credit. Please try again');
        }
      });
    });
  }

  formatBalance(balance: number): string {
    return balance.toFixed(2);
  }

  getFullImageUrl(relativeUrl: string | null | undefined): string {
    if (!relativeUrl) return '';
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    if (relativeUrl.startsWith('data:')) {
      return relativeUrl;
    }
    const parts = relativeUrl.split('/');
    if (parts.length >= 3 && (parts[0] === 'profile' || parts[0] === 'profiles')) {
      const userId = parts[1];
      const fileName = parts.slice(2).join('/');
      return `${environment.apiHost}Profile/${userId}/images/${fileName}`;
    }
    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }
}
