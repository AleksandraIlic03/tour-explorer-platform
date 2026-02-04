import { Component, OnInit } from '@angular/core';
import { PaymentService, PaymentRecord } from '../payment.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { SponsorshipService } from 'src/app/feature-modules/tour-authoring/services/sponsorship.service';

@Component({
	selector: 'xp-wallet-transactions',
	templateUrl: './wallet-transactions.component.html',
	styleUrls: ['./wallet-transactions.component.css']
})
export class WalletTransactionsComponent implements OnInit {
	records: (PaymentRecord & { tourName?: string | null })[] = [];
	loading = false;
	error: string | null = null;
	userId: number | null = null;

	constructor(
		private paymentService: PaymentService,
		private authService: AuthService,
		private tourService: TourAuthoringService,
		private sponsorshipService: SponsorshipService
	) {}

	ngOnInit(): void {
		this.authService.user$.subscribe(user => {
			if (user && user.id) {
				this.userId = user.id;
				const role = user.role?.toLowerCase();
				if (role === 'author') {
					this.loadSponsorshipHistory();
				} else {
					this.loadTransactions();
				}
			}
		});
	}

	loadTransactions(): void {
		if (!this.userId) return;
		this.loading = true;
		this.error = null;
		this.paymentService.getPaymentsForTourist(this.userId).subscribe({
			next: (res: PaymentRecord[]) => {
				const payments = res || [];
				this.resolveRecords(payments);
			},
			error: () => {
				this.error = 'Failed to load transactions';
				this.loading = false;
			}
		});
	}

	loadSponsorshipHistory(): void {
		this.loading = true;
		this.error = null;
		this.sponsorshipService.getSponsorshipHistory().subscribe({
			next: (sponsorships) => {
				const payments: PaymentRecord[] = sponsorships.map(s => ({
					touristId: s.authorId,
					tourId: s.tourId,
					price: s.price,
					paidAt: s.startDate,
					status: `Sponsorship (${s.durationDays}d)`
				}));
				this.resolveRecords(payments);
			},
			error: () => {
				this.error = 'Failed to load transactions';
				this.loading = false;
			}
		});
	}

	private resolveRecords(payments: PaymentRecord[]): void {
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
	}
}
