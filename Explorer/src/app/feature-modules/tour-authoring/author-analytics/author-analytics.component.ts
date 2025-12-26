import { Component, OnInit } from '@angular/core';
import { TourAuthoringService } from '../tour-authoring.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { ToursByPrice } from '../model/author-analytics.model';

import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { take } from 'rxjs/operators';

import { ChartConfiguration, ChartType } from 'chart.js';
import 'chart.js/auto';  // registruje default chart-ove

@Component({
  selector: 'xp-author-analytics',
  templateUrl: './author-analytics.component.html',
  styleUrls: ['./author-analytics.component.css']
})
export class AuthorAnalyticsComponent implements OnInit {

  private authorId: number = 0;
  isLoading = false;

  // Chart.js konfiguracija
  public barChartType: ChartType = 'bar';

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          color: '#555'
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          color: '#555'
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: true
      }
    }
  };

  public barChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Number of tours',
        backgroundColor: '#3f51b5',
        hoverBackgroundColor: '#303f9f'
      }
    ]
  };

  constructor(
    private tourAuthoringService: TourAuthoringService,
    private toastService: ToastService,
    private authService: AuthService          // <-- ovde ubacujemo AuthService
  ) {}

  ngOnInit(): void {
    // Uzmi trenutno ulogovanog user-a iz AuthService,
    // kao što radiš u SubheaderComponent.
    this.authService.user$
      .pipe(take(1))   // uzmi samo jednu vrednost i završi
      .subscribe((user: User | undefined) => {
        if (!user) {
          this.toastService.error('You must be logged in to view analytics.');
          return;
        }

        if (user.role !== 'author') {
          this.toastService.error('Analytics are available only for authors.');
          return;
        }

        this.authorId = user.id;    // OVDE DOBIJAMO authorId
        this.loadToursByPrice();    // tek sad zovemo backend
      });
  }

  private loadToursByPrice(): void {
    if (!this.authorId) {
      console.error('Author ID is not set for analytics.');
      return;
    }

    this.isLoading = true;

    this.tourAuthoringService.getToursCountByPrice(this.authorId).subscribe({
      next: (data: ToursByPrice[]) => {
        const labels = data.map(d => d.priceRange);
        const values = data.map(d => d.count);

        this.barChartData = {
          labels,
          datasets: [
            {
              data: values,
              label: 'Number of tours',
              backgroundColor: '#3f51b5',
              hoverBackgroundColor: '#303f9f'
            }
          ]
        };

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading analytics (tours by price):', err);
        this.toastService.error('Failed to load analytics for tours by price.');
        this.isLoading = false;
      }
    });
  }
}