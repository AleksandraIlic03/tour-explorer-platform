import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ClubService } from '../services/club.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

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
    private clubService: ClubService,
    private toastService: ToastService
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
      error: () => {
        this.pendingRequests = [];
        this.loading = false;
      }
    });
  }

  accept(request: any): void {
    if (this.clubClosed) {
      this.toastService.error('Club is closed — cannot accept join requests');
      return;
    }
    if (!this.clubId || !request.touristId) return;
    request.processing = true;
    this.clubService.acceptJoinRequest(this.clubId, request.touristId).subscribe({
      next: () => {
        request.processing = false;
        this.load();
      },
      error: () => {
        request.processing = false;
        this.toastService.error('Failed to accept request');
      }
    });
  }

  reject(request: any): void {
    if (this.clubClosed) {
      this.toastService.error('Club is closed — cannot reject join requests');
      return;
    }
    if (!this.clubId || !request.touristId) return;
    const confirmed = window.confirm('Are you sure you want to reject this request?');
    if (!confirmed) return;
    request.processing = true;
    this.clubService.rejectJoinRequest(this.clubId, request.touristId).subscribe({
      next: () => {
        request.processing = false;
        this.load();
      },
      error: () => {
        request.processing = false;
        this.toastService.error('Failed to reject request');
      }
    });
  }

  close(): void {
    this.dialogRef.close(true);
  }
}
