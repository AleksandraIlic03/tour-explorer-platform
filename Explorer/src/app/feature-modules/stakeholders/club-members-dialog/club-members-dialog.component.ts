import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ClubService } from '../services/club.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-club-members-dialog',
  templateUrl: './club-members-dialog.component.html',
  styleUrls: ['./club-members-dialog.component.css']
})
export class ClubMembersDialogComponent implements OnInit {
  members: any[] = [];
  loading: boolean = true;
  error: string | null = null;
  clubClosed: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { clubId: number },
    private dialogRef: MatDialogRef<ClubMembersDialogComponent>,
    private clubService: ClubService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.clubClosed = !!(this.data as any).clubClosed;
    this.loadMembers();
  }

  loadMembers(): void {
    this.loading = true;
    this.error = null;
    this.clubService.getClubMembers(this.data.clubId).subscribe({
      next: (members) => {
        this.members = members || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load members';
        this.loading = false;
      }
    });
  }

  removeMember(member: any): void {
    if (this.clubClosed) {
      this.toastService.error('Cannot remove members while the club is closed');
      return;
    }
    const confirmed = window.confirm(`Are you sure you want to remove ${member.name} ${member.surname} from the club?`);
    if (!confirmed) return;

    this.clubService.removeMember(this.data.clubId, member.id).subscribe({
      next: () => {
        this.members = this.members.filter(m => m.id !== member.id);
        this.toastService.success('Member removed successfully');
      },
      error: (err) => {
        this.toastService.error('Failed to remove member');
      }
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
