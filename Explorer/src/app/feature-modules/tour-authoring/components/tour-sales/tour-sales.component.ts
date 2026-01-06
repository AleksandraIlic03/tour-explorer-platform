import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourSale } from 'src/app/feature-modules/tour-authoring/models/tour-sale.model';
import { TourSaleService } from '../../services/tour-sales.service';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { forkJoin } from 'rxjs';
import { Tour } from '../../models/tour.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

interface TourSaleWithTours extends TourSale {
  tours: (Tour | null)[];
}

@Component({
  selector: 'app-tour-sales',
  templateUrl: './tour-sales.component.html',
  styleUrls: ['./tour-sales.component.css'],
})
export class TourSaleComponent implements OnInit {
  sales: TourSaleWithTours[] = [];
  authorId: number;

  shouldEdit: boolean = false;
  sale: TourSale;

  constructor(private saleService: TourSaleService, private tourService: TourAuthoringService, private authService: AuthService, private router: Router, private toastService: ToastService) {}

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
    forkJoin({
      tours: this.tourService.getToursByAuthor(this.authorId),
      sales: this.saleService.getSalesByAuthor(this.authorId)
    }).subscribe({
      next: ({ tours, sales }) =>
        this.sales = sales
        .map(sale => ({
          ...sale,
          tours: sale.tourIds.map(id => tours.results.find(t => t.id === id) || null).filter(t => !!t)
        }))
        .sort((a, b) => {
          if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
          return new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime()
        }),
      error: err => console.error(err)
    });
  }

  getTooltip(sale: TourSaleWithTours): string {
    const tours = sale.tours;
    if (!tours || tours.length === 0) return '';

    if (tours.length > 3) {
      return tours.slice(0, 3).map(t => t?.name).join('\n') + ` +${tours.length - 3} more`;
    }
    return tours.map(t => t?.name).join('\n');
  }

  onBack(): void {
    this.router.navigate(['/tours']);
  }

  onCreateClicked(): void {
    this.router.navigate(['/tours/sales/new']);
  }

  onEditClicked(sale: TourSale): void {
    this.router.navigate(['/tours/sales', sale.id,'edit']);
  }

  onDeleteClicked(sale: TourSale): void {
    this.saleService.deleteSale(sale.id).subscribe({
      next: () => {
        this.sales = this.sales.filter(s => s.id !== sale.id);
        this.toastService.success('Sale successfully deleted');
      },
      error: () => this.toastService.success('Failed to delete sale')
    });
  }
}
