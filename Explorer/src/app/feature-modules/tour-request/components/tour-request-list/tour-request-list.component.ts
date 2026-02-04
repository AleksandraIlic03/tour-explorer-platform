import { Component, OnInit } from '@angular/core';
import { TourRequest } from 'src/app/feature-modules/tour-request/model/tour-request.model';
import { TourRequestService } from 'src/app/feature-modules/tour-request/tour-request.service';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-tour-request-list',
  templateUrl: './tour-request-list.component.html',
  styleUrls: ['./tour-request-list.component.css']
})
export class TourRequestListComponent implements OnInit {

  requests: TourRequest[] = [];
  displayedColumns: string[] = ['status', 'description', 'price', 'difficulty', 'location'];

  constructor(
    private service: TourRequestService,
    private router: Router) { }

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.service.getRequests(0, 0).subscribe({
      next: (result) => {
        this.requests = result.results;
      },
      error: (err) => {
        console.error('Error loading requests:', err);
      }
    });
  }

  createNew(): void {
    this.router.navigate(['/tour-request/form']);
  }

  onEdit(request: TourRequest): void {
    this.router.navigate(['/tour-request/form', request.id]);
  }

  onDelete(id: number): void {
    this.service.deleteRequest(id).subscribe({
        next: () => {
          this.loadRequests();
        },
        error: (err) => console.error(err)
    });
  }
  
  getStatusClass(status: string| undefined): string {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'Accepted': return 'status-accepted';
      case 'Rejected': return 'status-rejected';
      default: return '';
    }
  }

  getDifficultyLabel(difficulty: string): string {
    return difficulty; 
  }

  getStatusLabel(status: string| undefined): string {
    return status|| 'Unknown';
  }
  
}