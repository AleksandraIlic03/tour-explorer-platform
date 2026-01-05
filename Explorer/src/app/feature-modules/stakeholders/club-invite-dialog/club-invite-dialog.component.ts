import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ClubService } from '../services/club.service';
import { AvailableTourist } from '../models/club-invite.model';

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
    private clubService: ClubService
  ) {
    this.loadAvailableTourists();
  }

  loadAvailableTourists(): void {
    this.clubService.getAvailableTourists(this.data.clubId).subscribe({
      next: (tourists) => {
        this.availableTourists = tourists;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load available tourists';
        this.loading = false;
        console.error('Error loading tourists:', err);
      }
    });
  }

  inviteTourist(tourist: AvailableTourist): void {
    this.clubService.inviteTourist(this.data.clubId, tourist.id).subscribe({
      next: () => {
        // Remove invited tourist from list
        this.availableTourists = this.availableTourists.filter(t => t.id !== tourist.id);
        alert(`Invitation sent to ${tourist.username}`);
      },
      error: (err) => {
        alert('Failed to send invitation');
        console.error('Error inviting tourist:', err);
      }
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
