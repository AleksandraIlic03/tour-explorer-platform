import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ClubService } from '../services/club.service';

@Component({
  selector: 'app-club-pending-requests-dialog',
  templateUrl: './club-pending-requests-dialog.component.html',
  styleUrls: ['./club-pending-requests-dialog.component.css']
})
export class ClubPendingRequestsDialogComponent implements OnInit {
  clubId: number;
  pendingRequests: any[] = [];
  loading = false;
  clubClosed: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<ClubPendingRequestsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private clubService: ClubService
  ) {
    this.clubId = data?.clubId;
    this.clubClosed = !!data?.clubClosed;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (!this.clubId) return;
    this.loading = true;
    this.clubService.getPendingRequests(this.clubId).subscribe({
      next: (res) => {
        this.pendingRequests = (res || []).map((r: any) => ({ ...r, processing: false }));
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load pending requests in dialog', err);
        this.pendingRequests = [];
        this.loading = false;
      }
    });
  }

  accept(request: any): void {
    if (this.clubClosed) {
      alert('Club is closed — cannot accept join requests.');
      return;
    }
    if (!this.clubId || !request.touristId) return;
    request.processing = true;
    this.clubService.acceptJoinRequest(this.clubId, request.touristId).subscribe({
      next: (res) => {
        request.processing = false;
        this.load();
      },
      error: (err) => {
        console.error('Failed to accept request', err);
        request.processing = false;
        alert('Failed to accept request.');
      }
    });
  }

  reject(request: any): void {
    if (this.clubClosed) {
      alert('Club is closed — cannot reject join requests.');
      return;
    }
    if (!this.clubId || !request.touristId) return;
    const confirmed = window.confirm('Are you sure you want to reject this request?');
    if (!confirmed) return;
    request.processing = true;
    this.clubService.rejectJoinRequest(this.clubId, request.touristId).subscribe({
      next: (res) => {
        request.processing = false;
        this.load();
      },
      error: (err) => {
        console.error('Failed to reject request', err);
        request.processing = false;
        alert('Failed to reject request.');
      }
    });
  }

  close(): void {
    this.dialogRef.close(true);
  }
}
