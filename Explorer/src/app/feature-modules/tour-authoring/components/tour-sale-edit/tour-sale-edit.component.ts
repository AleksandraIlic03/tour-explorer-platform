import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourSale } from '../../models/tour-sale.model';
import { TourSaleService } from '../../services/tour-sales.service';
import { Tour } from '../../models/tour.model';
import { TourAuthoringService } from '../../services/tour-authoring.service';

@Component({
  selector: 'xp-tour-sale-edit',
  templateUrl: './tour-sale-edit.component.html',
  styleUrls: ['./tour-sale-edit.component.css']
})
export class TourSaleEditComponent implements OnInit {
  authorId: number = 0;
  sale: TourSale;
  isLoading: boolean = true;
  tours: Tour[];

  constructor(private service: TourSaleService, private router: Router, private route: ActivatedRoute, private authService: AuthService, private tourService: TourAuthoringService) {}

  ngOnInit(): void {
    const saleId = this.route.snapshot.params['id'];
    this.authorId = this.authService.user$.value.id;

    if (saleId) this.loadSale(parseInt(saleId));
    else this.isLoading = false;
  }

  onBack(): void {
    this.router.navigate(['/tours/sales']);
  }

  loadSale(saleId: number): void {
    this.service.getSale(saleId).subscribe({
      next: (sale) => {
        this.sale = sale;
        this.loadTours(sale.tourIds);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading sale:', err);
        alert('Error loading sale');
        this.router.navigate(['/tours/sales']);
      }
    });
  }

  loadTours(ids: number[]): void {
    this.tourService.getMultipleTours(ids).subscribe({
      next: (tours) => this.tours = tours,
      error: (err) => console.error('Error loading sale tours:', err)
    });
  }
}
