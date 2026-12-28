import { Component, OnInit, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ClubService } from '../../services/club.service';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-club-list',
  templateUrl: './club-list.component.html',
  styleUrls: ['./club-list.component.css']
})
export class ClubListComponent implements OnInit, OnChanges {
  @Input() clubsInput?: any[] | null;
  @Output() editClubEvent = new EventEmitter<any>();
  @Output() deleteClubEvent = new EventEmitter<any>();

  clubs: any[] = [];
  loading = false;
  error: string | null = null;
  imageIndexes: Record<string | number, number> = {};
  currentUserId: number | null = null;
  currentUserRole: string | null = null;
  activeTab: 'all' | 'my' = 'all';
  scopeTabIndex: number = 0;
  allClubs: any[] = [];
  myClubs: any[] = [];
  filteredClubs: any[] = [];
  searchTerm: string = '';
  showFilters: boolean = false;

  constructor(private clubService: ClubService, private router: Router, private auth: AuthService, private toastService: ToastService) { }

  ngOnInit(): void {
    if (this.clubsInput && this.clubsInput.length) {
      this.setClubsFromInput(this.clubsInput);
    } else {
      this.loadClubs();
    }
    this.auth.user$.subscribe(u => {
      this.currentUserId = u?.id ?? null;
      const role = u?.role ?? null;
      this.currentUserRole = role ? role.toString().toLowerCase() : null;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['clubsInput'] && this.clubsInput) {
      this.setClubsFromInput(this.clubsInput);
    }
  }

  private setClubsFromInput(list: any[]): void {
    this.clubs = list || [];
    this.clubs.forEach((c: any, i: number) => {
      const key = c.id ?? i;
      this.imageIndexes[key] = 0;
    });
  }

  loadClubs(): void {
    this.loading = true;
    this.error = null;
    this.clubService.getClubs().subscribe({
      next: (clubs) => {
        this.allClubs = clubs || [];
        this.loadMembershipStatuses();
        this.filterClubsByTab();
        this.clubs.forEach((c: any, i: number) => {
          const key = c.id ?? i;
          this.imageIndexes[key] = 0;
        });
        this.loading = false;
      },
      error: (err) => {
        if (err && err.status === 403) {
          this.error = null;
        } else {
          this.error = err?.message || 'Error loading clubs';
        }
        this.loading = false;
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
    
    const fullUrl = this.clubService.getFullImageUrl(trimmed);
    return fullUrl;
  }

  getImageIndexForClub(c: any, idx?: number): number {
    const key = c?.id ?? idx ?? 0;
    return this.imageIndexes[key] ?? 0;
  }

  nextImage(c: any, idx?: number): void {
    const key = c?.id ?? idx ?? 0;
    const len = (c?.images?.length) ?? 0;
    if (!len) return;
    this.imageIndexes[key] = ((this.imageIndexes[key] ?? 0) + 1) % len;
  }

  prevImage(c: any, idx?: number): void {
    const key = c?.id ?? idx ?? 0;
    const len = (c?.images?.length) ?? 0;
    if (!len) return;
    this.imageIndexes[key] = ((this.imageIndexes[key] ?? 0) - 1 + len) % len;
  }

  isOwner(c: any): boolean {
    if (c == null) return false;
    return this.currentUserId !== null && c.creatorId === this.currentUserId;
  }

  viewClubDetails(c: any): void {
    if (!c?.id) return;
    this.router.navigate(['/clubs/details', c.id]);
  }

  editClub(c: any): void {
    if (!c?.id) return;
    if (this.editClubEvent.observers && this.editClubEvent.observers.length) {
      this.editClubEvent.emit(c);
      return;
    }
    this.router.navigate(['/clubs/edit', c.id]);
  }

  deleteClub(c: any): void {
    if (!c?.id) return;
    if (this.deleteClubEvent.observers && this.deleteClubEvent.observers.length) {
      this.deleteClubEvent.emit(c);
      return;
    }
    const confirmed = window.confirm('Are you sure you want to delete this club?');
    if (!confirmed) return;
    this.clubService.deleteClub(c.id).subscribe({
      next: () => {
        this.loadClubs();
      },
      error: () => {
        this.error = 'Error deleting club';
      }
    });
  }

  onTabChange(index: number): void {
    this.activeTab = index === 0 ? 'all' : 'my';
    this.scopeTabIndex = index;
    this.searchTerm = '';
    this.filterClubsByTab();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  onSearchChange(): void {
    this.applySearch();
  }

  applySearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredClubs = [...this.clubs];
      return;
    }

    const searchLower = this.searchTerm.toLowerCase().trim();
    this.filteredClubs = this.clubs.filter(club => {
      const nameMatch = club.name?.toLowerCase().includes(searchLower);
      const descriptionMatch = club.description?.toLowerCase().includes(searchLower);
      return nameMatch || descriptionMatch;
    });
  }

  private filterClubsByTab(): void {
    if (this.activeTab === 'all') {
      this.clubs = this.allClubs;
    } else {
      this.myClubs = this.allClubs.filter(club => 
        club.creatorId === this.currentUserId || 
        club.members?.some((m: any) => m.id === this.currentUserId)
      );
      this.clubs = this.myClubs;
    }
    this.filteredClubs = [...this.clubs];
    this.applySearch();
  }

  loadMembershipStatuses(): void {
    if (this.currentUserRole !== 'tourist') return;
    
    this.allClubs.forEach(club => {
      if (club.ownerId !== this.currentUserId) {
        this.clubService.getMembershipStatus(club.id).subscribe({
          next: (response) => {
            club.membershipStatus = response.Status;
          },
          error: () => {
            club.membershipStatus = 'None';
          }
        });
      }
    });
  }

  requestToJoin(club: any): void {
    club.requestingJoin = true;
    this.clubService.requestToJoin(club.id).subscribe({
      next: () => {
        club.membershipStatus = 'Pending';
        club.requestingJoin = false;
        this.toastService.success('Join request sent successfully');
      },
      error: () => {
        club.requestingJoin = false;
        this.toastService.error('Failed to send join request');
      }
    });
  }

  cancelJoinRequest(club: any): void {
    club.cancellingRequest = true;
    this.clubService.cancelJoinRequest(club.id).subscribe({
      next: () => {
        club.membershipStatus = 'None';
        club.cancellingRequest = false;
        this.toastService.success('Join request cancelled successfully');
      },
      error: () => {
        club.cancellingRequest = false;
        this.toastService.error('Failed to cancel join request');
      }
    });
  }
}
