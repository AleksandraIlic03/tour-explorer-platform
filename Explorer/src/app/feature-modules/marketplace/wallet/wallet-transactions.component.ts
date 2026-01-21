import { Component, OnInit } from '@angular/core';
import { PaymentService, PaymentRecord } from '../payment.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';

@Component({
	selector: 'xp-wallet-transactions',
	templateUrl: './wallet-transactions.component.html',
	styleUrls: ['./wallet-transactions.component.css']
})
export class WalletTransactionsComponent implements OnInit {
	records: (PaymentRecord & { tourName?: string | null })[] = [];
	loading = false;
	error: string | null = null;
	touristId: number | null = null;

	constructor(
		private paymentService: PaymentService,
		private authService: AuthService
		,
		private tourService: TourAuthoringService
	) {}

	ngOnInit(): void {
		this.authService.user$.subscribe(user => {
			if (user && user.id) {
				this.touristId = user.id;
				this.loadTransactions();
			}
		});
	}

	loadTransactions(): void {
		if (!this.touristId) return;
		this.loading = true;
		this.error = null;
		this.paymentService.getPaymentsForTourist(this.touristId).subscribe({
			next: (res: PaymentRecord[]) => {
				const payments = res || [];
				const tourIds = Array.from(new Set(payments.map(p => p.tourId))).filter(id => id != null);
				if (tourIds.length > 0) {
					this.tourService.getMultipleTours(tourIds).subscribe({
						next: (tours: Tour[]) => {
							const map = new Map<number, string>();
							tours.forEach(t => { if (t.id != null) map.set(t.id, t.name); });
							this.records = payments.map(p => ({ ...p, tourName: map.get(p.tourId) || null }));
							this.loading = false;
						},
						error: () => {
							this.records = payments.map(p => ({ ...p, tourName: null }));
							this.loading = false;
						}
					});
				} else {
					this.records = payments.map(p => ({ ...p, tourName: null }));
					this.loading = false;
				}
			},
			error: (err: any) => {
				this.error = 'Failed to load transactions';
				this.loading = false;
			}
		});
	}
}
