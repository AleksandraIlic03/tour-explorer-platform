import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClubService } from '../club.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { ClubInviteDialogComponent } from '../club-invite-dialog/club-invite-dialog.component';
import { ClubMembersDialogComponent } from '../club-members-dialog/club-members-dialog.component';
import { ClubInvite } from '../model/club-invite.model';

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
        
        if (!this.isOwner) {
          this.checkForInvite(id);
        }
      },
      error: (err) => {
        console.error('Failed to load club', err);
        this.router.navigate(['/clubs']);
      }
    });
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
    this.dialog.open(ClubInviteDialogComponent, {
      width: '500px',
      data: { clubId: this.club.id }
    });
  }

  showMembers(): void {
    if (!this.club?.id) return;
    this.dialog.open(ClubMembersDialogComponent, {
      width: '500px',
      data: { clubId: this.club.id }
    });
  }

  acceptInvite(): void {
    if (!this.myInvite?.id) return;
    
    this.clubService.acceptInvite(this.myInvite.id).subscribe({
      next: () => {
        alert('You have successfully joined the club!');
        this.myInvite = null;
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
}
