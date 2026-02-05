import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ClubService } from '../services/club.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { PremiumService } from '../services/premium.service';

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
  premiumStatusMap = new Map<number, boolean>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { clubId: number },
    private dialogRef: MatDialogRef<ClubMembersDialogComponent>,
    private clubService: ClubService,
    private toastService: ToastService,
    private premiumService: PremiumService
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
        this.loadPremiumStatuses();
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load members';
        this.loading = false;
      }
    });
  }

  private loadPremiumStatuses(): void {
    if (this.members.length === 0) return;
    
    const userIds = this.members.map(m => m.id).filter(id => id !== undefined) as number[];
    
    if (userIds.length === 0) return;

    this.premiumService.batchGetStatus(userIds).subscribe({
      next: (statusMap) => {
        this.premiumStatusMap = statusMap;
      },
      error: (err) => {
        console.error('Error loading premium statuses:', err);
      }
    });
  }

  isPremiumUser(userId: number | undefined): boolean {
    if (!userId) return false;
    return this.premiumStatusMap.get(userId) || false;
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
