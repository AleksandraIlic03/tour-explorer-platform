import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ClubService } from '../services/club.service';
import { AvailableTourist } from '../models/club-invite.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-club-invite-dialog',
  templateUrl: './club-invite-dialog.component.html',
  styleUrls: ['./club-invite-dialog.component.css']
})
export class ClubInviteDialogComponent {
  availableTourists: AvailableTourist[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<ClubInviteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { clubId: number },
    private clubService: ClubService,
    private toastService: ToastService
  ) {
    this.loadAvailableTourists();
  }

  loadAvailableTourists(): void {
    this.clubService.getAvailableTourists(this.data.clubId).subscribe({
      next: (tourists) => {
        this.availableTourists = tourists;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load available tourists';
        this.loading = false;
      }
    });
  }

  inviteTourist(tourist: AvailableTourist): void {
    this.clubService.inviteTourist(this.data.clubId, tourist.id).subscribe({
      next: () => {
        // Remove invited tourist from list
        this.availableTourists = this.availableTourists.filter(t => t.id !== tourist.id);
        this.toastService.success(`Invitation sent to ${tourist.username}`);
      },
      error: () => {
        this.toastService.error('Failed to send invitation');
      }
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
