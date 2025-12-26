import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClubService } from '../services/club.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { ClubInviteDialogComponent } from '../club-invite-dialog/club-invite-dialog.component';
import { ClubMembersDialogComponent } from '../club-members-dialog/club-members-dialog.component';
import { ClubPendingRequestsDialogComponent } from '../club-pending-requests-dialog/club-pending-requests-dialog.component';
import { ClubInvite } from '../models/club-invite.model';

@Component({
  selector: 'app-club-details',
  templateUrl: './club-details.component.html',
  styleUrls: ['./club-details.component.css']
})
export class ClubDetailsComponent implements OnInit {

  club?: any;
  currentUserId: number | null = null;
  isOwner: boolean = false;
  currentImageIndex: number = 0;
  myInvite: ClubInvite | null = null;
  pendingRequests: any[] = [];
  pendingRequestsCount: number = 0;
  showPendingRequests: boolean = false;
  membershipStatus: string = 'None';
  optimisticPending: boolean = false;
  clubClosed: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clubService: ClubService,
    private authService: AuthService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.currentUserId = user?.id ?? null;
    });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/clubs']);
      return;
    }

    this.clubService.getClubs().subscribe({
      next: (clubs) => {
        this.club = clubs.find(c => c.id === id);
        if (!this.club) {
          this.router.navigate(['/clubs']);
          return;
        }
        this.isOwner = this.currentUserId !== null && this.club.creatorId === this.currentUserId;
        
        // normalize and set closed status
        this.updateClubStatusFlags();

        if (!this.isOwner) {
          this.checkForInvite(id);
          this.loadMembershipStatus(id);
        } else {
          this.loadPendingRequests(id);
        }
      },
      error: (err) => {
        console.error('Failed to load club', err);
        this.router.navigate(['/clubs']);
      }
    });
  }

  private updateClubStatusFlags(): void {
    const raw = this.club && (this.club.status || this.club.Status || this.club.StatusName || 'Active');
    const normalized = ('' + raw).toString();
    const norm = normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
    this.clubClosed = (norm === 'Closed');
  }

  checkForInvite(clubId: number): void {
    this.clubService.getMyInvite(clubId).subscribe({
      next: (invite) => {
        this.myInvite = invite;
      },
      error: (err) => {
        console.error('Failed to check invite', err);
      }
    });
  }

  loadPendingRequests(clubId: number): void {
    console.log('Loading pending requests for club:', clubId);
    this.clubService.getPendingRequests(clubId).subscribe({
      next: (requests) => {
        console.log('Pending requests received:', requests);
        // Normalize backend DTOs (PascalCase) to frontend-friendly fields
        this.pendingRequests = (requests || []).map((r: any) => {
          const touristName = (
            r.TouristUsername ||
            r.touristUsername ||
            (r.Name && r.Surname ? `${r.Name} ${r.Surname}` : null) ||
            r.TouristName ||
            r.touristName ||
            r.FullName ||
            r.fullName ||
            r.DisplayName ||
            r.displayName ||
            r.TouristEmail ||
            r.touristEmail ||
            ''
          );
          const requestedAt = r.RequestedAt || r.requestedAt || r.CreatedAt || r.createdAt || r.RequestedAtUtc || null;
          const touristId = r.TouristId || r.touristId || r.TouristID || r.touristID || r.TouristId || null;
          return { ...r, touristName, requestedAt, touristId, processing: false };
        });
        this.pendingRequestsCount = this.pendingRequests.length;
      },
      error: (err) => {
        console.error('Failed to load pending requests', err);
        console.error('Error details:', err.error);
        this.pendingRequests = [];
        this.pendingRequestsCount = 0;
      }
    });
  }

  togglePendingRequests(): void {
    this.showPendingRequests = !this.showPendingRequests;
  }

  acceptRequest(request: any): void {
    if (!this.club?.id || !request.touristId) return;
    
    request.processing = true;
    this.clubService.acceptJoinRequest(this.club.id, request.touristId).subscribe({
      next: (response) => {
        alert(response.message || 'Request accepted successfully!');
        this.loadPendingRequests(this.club!.id);
      },
      error: (err) => {
        console.error('Failed to accept request', err);
        alert('Failed to accept the request.');
        request.processing = false;
      }
    });
  }

  rejectRequest(request: any): void {
    if (!this.club?.id || !request.touristId) return;
    
    const confirmed = window.confirm('Are you sure you want to reject this request?');
    if (!confirmed) return;

    request.processing = true;
    this.clubService.rejectJoinRequest(this.club.id, request.touristId).subscribe({
      next: (response) => {
        alert(response.message || 'Request rejected successfully!');
        this.loadPendingRequests(this.club!.id);
      },
      error: (err) => {
        console.error('Failed to reject request', err);
        alert('Failed to reject the request.');
        request.processing = false;
      }
    });
  }

  buildImageSrc(img: string | undefined | null): string {
    if (!img) return '';
    const trimmed = img.trim();
    
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    
    if (trimmed.startsWith('data:')) {
      return trimmed;
    }
    
    return this.clubService.getFullImageUrl(trimmed);
  }

  get currentImageUrl(): string {
    if (!this.club?.images?.length) return '';
    return this.buildImageSrc(this.club.images[this.currentImageIndex]);
  }

  get hasMultipleImages(): boolean {
    return (this.club?.images?.length || 0) > 1;
  }

  nextImage(): void {
    if (!this.club?.images?.length) return;
    this.currentImageIndex = (this.currentImageIndex + 1) % this.club.images.length;
  }

  previousImage(): void {
    if (!this.club?.images?.length) return;
    this.currentImageIndex = (this.currentImageIndex - 1 + this.club.images.length) % this.club.images.length;
  }

  goToEdit(): void {
    if (this.club) {
      this.router.navigate(['/clubs/edit', this.club.id]);
    }
  }

  deleteClub(): void {
    if (!this.club?.id) return;
    const confirmed = window.confirm('Are you sure you want to delete this club?');
    if (!confirmed) return;
    
    this.clubService.deleteClub(this.club.id).subscribe({
      next: () => {
        this.router.navigate(['/clubs']);
      },
      error: (err) => {
        console.error('Failed to delete club', err);
        alert('Failed to delete the club.');
      }
    });
  }

  inviteMembers(): void {
    if (!this.club?.id) return;
    if (this.clubClosed) {
      alert('Club is closed and cannot invite tourists.');
      return;
    }

    this.dialog.open(ClubInviteDialogComponent, {
      width: '500px',
      data: { clubId: this.club.id, clubClosed: this.clubClosed }
    });
  }

  showMembers(): void {
    if (!this.club?.id) return;
    this.dialog.open(ClubMembersDialogComponent, {
      width: '500px',
      data: { clubId: this.club.id, clubClosed: this.clubClosed }
    });
  }

  openPendingRequestsDialog(): void {
    if (!this.club?.id) return;
    const ref = this.dialog.open(ClubPendingRequestsDialogComponent, {
      width: '600px',
      data: { clubId: this.club.id, clubClosed: this.clubClosed }
    });

    ref.afterClosed().subscribe(() => {
      // refresh pending count after dialog closes
      this.loadPendingRequests(this.club!.id);
    });
  }

  acceptInvite(): void {
    if (!this.myInvite?.id) return;
    
    this.clubService.acceptInvite(this.myInvite.id).subscribe({
      next: () => {
        alert('You have successfully joined the club!');
        this.myInvite = null;
        // mark user as member so UI hides the Join button immediately
        this.membershipStatus = 'Member';
        this.optimisticPending = false;
        if (this.club && this.club.id) {
          // refresh authoritative membership status from server
          this.loadMembershipStatus(this.club.id);
        }
      },
      error: (err) => {
        console.error('Failed to accept invite', err);
        alert('Failed to accept the invitation.');
      }
    });
  }

  rejectInvite(): void {
    if (!this.myInvite?.id) return;
    
    const confirmed = window.confirm('Are you sure you want to reject this invitation?');
    if (!confirmed) return;

    this.clubService.rejectInvite(this.myInvite.id).subscribe({
      next: () => {
        alert('Invitation rejected.');
        this.myInvite = null;
      },
      error: (err) => {
        console.error('Failed to reject invite', err);
        alert('Failed to reject the invitation.');
      }
    });
  }

  loadMembershipStatus(clubId: number): void {
    console.log('Requesting membership status for club', clubId, 'currentUserId=', this.currentUserId);
    this.clubService.getMembershipStatus(clubId).subscribe({
      next: (response) => {
        console.log('Membership status response raw:', response);
        const raw = (response && (response.Status || (response as any).status)) || 'None';
        const normalized = ('' + raw).toString();
        // Normalize to 'Member' | 'Pending' | 'None'
        const norm = normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
        this.membershipStatus = norm;
        console.log('Membership status set to:', this.membershipStatus);
      },
      error: (err) => {
        console.error('Failed to load membership status', err);
        this.membershipStatus = 'None';
      }
    });
  }

  requestToJoin(): void {
    if (!this.club?.id) return;
    // Prevent sending a join request if already a member
    if (this.membershipStatus === 'Member') return;
    if (this.clubClosed) {
      alert('Club is closed and is not accepting join requests.');
      return;
    }
    
    console.log('Sending join request for club:', this.club.id);
    // optimistic UI flag
    this.optimisticPending = true;
    this.clubService.requestToJoin(this.club.id).subscribe({
      next: (response) => {
        console.log('Join request response:', response);
        // Set status immediately to Pending for immediate UI feedback
        this.membershipStatus = 'Pending';
        // Poll server a few times to ensure backend persisted the request
        this.pollMembershipStatus(this.club!.id, 4, 800);
      },
      error: (err) => {
        console.error('Failed to send join request', err);
        console.error('Error details:', err.error);
        // rollback optimistic
        this.optimisticPending = false;
        alert('Failed to send join request.');
      }
    });
  }

  private pollMembershipStatus(clubId: number, attempts: number, delayMs: number): void {
    if (attempts <= 0) {
      this.optimisticPending = false;
      return;
    }
    setTimeout(() => {
      this.clubService.getMembershipStatus(clubId).subscribe({
        next: (response) => {
          const status = (response && (response.Status)) || 'None';
          if (status === 'Pending' || status === 'Member') {
            this.membershipStatus = status;
            this.optimisticPending = false;
          } else {
            // try again
            this.pollMembershipStatus(clubId, attempts - 1, delayMs);
          }
        },
        error: () => {
          // try again
          this.pollMembershipStatus(clubId, attempts - 1, delayMs);
        }
      });
    }, delayMs);
  }

  cancelJoinRequest(): void {
    if (!this.club?.id) return;
    console.log('Cancelling join request for club:', this.club.id);
    if (this.clubClosed) {
      alert('Club is closed.');
      return;
    }
    this.clubService.cancelJoinRequest(this.club.id).subscribe({
      next: (response) => {
        console.log('Cancel request response:', response);
        // Set status immediately to None for immediate UI feedback
        this.membershipStatus = 'None';
        this.optimisticPending = false;
        // Reload status from server to ensure persistent sync
        this.loadMembershipStatus(this.club!.id);
      },
      error: (err) => {
        console.error('Failed to cancel join request', err);
        console.error('Error details:', err.error);
        alert('Failed to cancel join request.');
      }
    });
  }

  closeClub(): void {
    if (!this.club?.id) return;
    if (!this.isOwner) return;

    const confirmed = window.confirm('Are you sure you want to close this club? This action cannot be undone.');
    if (!confirmed) return;

    this.clubService.closeClub(this.club.id).subscribe({
      next: () => {
        alert('Club closed successfully.');
        if (this.club) this.club.status = 'Closed';
        this.updateClubStatusFlags();
      },
      error: (err) => {
        console.error('Failed to close club', err);
        alert('Failed to close club.');
      }
    });
  }
}
