import { Component, OnInit } from '@angular/core';
import { TourRequest } from 'src/app/feature-modules/tour-request/model/tour-request.model';
import { TourRequestService } from 'src/app/feature-modules/tour-request/tour-request.service';

@Component({
  selector: 'xp-tour-request-list',
  templateUrl: './tour-request-list.component.html',
  styleUrls: ['./tour-request-list.component.css']
})
export class TourRequestListComponent implements OnInit {

  requests: TourRequest[] = [];
  displayedColumns: string[] = ['status', 'description', 'price', 'difficulty', 'location'];

  constructor(private service: TourRequestService) { }

  ngOnInit(): void {
    this.service.getRequests(1, 100).subscribe({
      next: (result) => {
        this.requests = result.results;
      },
      error: (err) => {
        console.error('Error loading requests:', err);
      }
    });
  }
  
  getStatusClass(status: string): string {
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

  getStatusLabel(status: string): string {
    return status;
  }
}