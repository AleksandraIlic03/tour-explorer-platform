import { Component, OnInit } from '@angular/core';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
//import { ToursByPrice, TourReviewStatistics } from '../model/author-analytics.model';
import { ToursByPrice, TourReviewStatistics } from 'src/app/feature-modules/tour-authoring/models/author-analytics.model';
import { TourReviewStatsItem } from 'src/app/feature-modules/tour-authoring/models/author-analytics.model';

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
  reviewsList: TourReviewStatsItem[] = [];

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

  selectedPeriod: string = 'all';
  reviewStats: TourReviewStatistics | null = null;

  public reviewChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, color: '#555' }
      },
      x: {
        ticks: { color: '#555' }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    }
  };

  public reviewChartData: ChartConfiguration['data'] = {
    labels: ['1', '2', '3', '4', '5'], 
    datasets: [
      {
        data: [],
        label: 'Number of reviews',
        backgroundColor: '#673ab7',
        hoverBackgroundColor: '#512da8',
        borderRadius: 4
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
        this.loadReviewStatistics();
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
              backgroundColor: '#48d4d1ff',
              hoverBackgroundColor: '#48d4d1ff'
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

  loadReviewStatistics(): void {
    if (!this.authorId) return;

    this.tourAuthoringService.getReviewStatistics(this.authorId, this.selectedPeriod).subscribe({
      next: (stats: TourReviewStatistics) => {
        this.reviewStats = stats;

        this.reviewChartData = {
          labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
          datasets: [
            {
              data: [stats.count1, stats.count2, stats.count3, stats.count4, stats.count5],
              label: 'Reviews',
              backgroundColor: '#48d4d1ff'
            }
          ]
        };
      },
      error: (err) => {
        console.error(err);
        this.toastService.error('Failed to load review statistics.');
      }
    });
    this.tourAuthoringService.getAuthorReviews(this.authorId, this.selectedPeriod).subscribe({
        next: (data) => {
            this.reviewsList = data;
        },
        error: (err) => console.error('Error loading reviews list', err)
    });
  }

  onPeriodChange(): void {
    this.loadReviewStatistics();
  }
}