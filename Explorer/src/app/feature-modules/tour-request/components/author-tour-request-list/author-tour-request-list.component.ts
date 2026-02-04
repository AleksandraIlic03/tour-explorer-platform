import { Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { TourRequestService } from '../../tour-request.service';
import { TourRequest } from '../../model/tour-request.model';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-author-tour-request-list',
  templateUrl: './author-tour-request-list.component.html',
  styleUrls: ['./author-tour-request-list.component.css']
})
export class AuthorTourRequestListComponent implements OnInit {
  requests: TourRequest[] = [];
  totalCount = 0;
  pageSize = 10;
  pageIndex = 0;

  isLoading = false;
  errorMessage = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private tourRequestService: TourRequestService, private router: Router) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(page: number = 1, pageSize: number = 10): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.requests = [];

    this.tourRequestService.getAuthorRequests(page, pageSize).subscribe({
      next: (paged) => {
        this.requests = paged.results;
        this.totalCount = paged.totalCount;
        this.pageSize = pageSize;
        this.pageIndex = page - 1;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading tour requests', err);
        this.errorMessage = 'Failed to load tour requests.';
        this.isLoading = false;
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.loadRequests(event.pageIndex + 1, event.pageSize);
  }

  accept(req: TourRequest): void {
    if (req.status !== 'Pending') return;

    this.tourRequestService.acceptAuthorRequest(req.id!).subscribe({
      next: (updated) => {
        req.status = updated.status;
        req.authorId = updated.authorId;

        // Navigacija na TourCreate + prosleđivanje celog zahteva
        this.router.navigate(['/tours/new'], {
          state: { tourRequest: req }
        });
      },
      error: (err) => {
        console.error('Error accepting request', err);
        this.errorMessage = 'Failed to accept request.';
      }
    });
  }

  decline(req: TourRequest): void {
    if (req.status !== 'Pending') return;
    if (!confirm('Are you sure you want to decline this request?')) return;

    this.tourRequestService.declineAuthorRequest(req.id!).subscribe({
      next: (updated) => {
        req.status = updated.status;
      },
      error: (err) => {
        console.error('Error declining request', err);
        this.errorMessage = 'Failed to decline request.';
      }
    });
  }

  formatLocation(req: TourRequest): string {
    if (!req.location) return '';
    const { latitude, longitude } = req.location;
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }

  formatTags(req: TourRequest): string {
    return (req.tags || []).join(', ');
  }
}