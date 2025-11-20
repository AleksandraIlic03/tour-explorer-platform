import { Component, OnInit, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ClubService } from '../club.service';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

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

  constructor(private clubService: ClubService, private router: Router, private auth: AuthService) { }

  ngOnInit(): void {
    // If a parent provides clubs via @Input, use them; otherwise load from service
    if (this.clubsInput && this.clubsInput.length) {
      this.setClubsFromInput(this.clubsInput);
    } else {
      this.loadClubs();
    }
    this.auth.user$.subscribe(u => {
      this.currentUserId = u?.id ?? null;
      this.currentUserRole = u?.role ?? null;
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
        console.log('ClubService.getClubs response:', clubs);
        this.clubs = clubs || [];
        this.clubs.forEach((c: any, i: number) => {
          const key = c.id ?? i;
          this.imageIndexes[key] = 0;
        });
        this.loading = false;
      },
      error: (err) => {
        // Handle 403 (forbidden) gracefully: show friendly message and avoid noisy console output
        if (err && err.status === 403) {
          // Backend returned 403; we already show a tourist-only banner in the template,
          // so avoid duplicating the same message in the error box.
          this.error = null;
        } else {
          console.error('Error loading clubs', err);
          this.error = err?.message || 'Greška pri učitavanju klubova';
        }
        this.loading = false;
      }
    });
  }

  buildImageSrc(img: string | undefined | null): string {
    if (!img) return '';
    const trimmed = img.trim();
    if (trimmed.startsWith('data:')) return trimmed;
    return 'data:image/png;base64,' + trimmed;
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

  editClub(c: any): void {
    if (!c?.id) return;
    // If a parent is listening, emit the event; otherwise navigate to the edit route
    if (this.editClubEvent.observers && this.editClubEvent.observers.length) {
      this.editClubEvent.emit(c);
      return;
    }
    this.router.navigate(['/clubs/edit', c.id]);
  }

  deleteClub(c: any): void {
    if (!c?.id) return;
    // If a parent is listening, emit the delete event and let parent handle confirmation
    if (this.deleteClubEvent.observers && this.deleteClubEvent.observers.length) {
      this.deleteClubEvent.emit(c);
      return;
    }
    const confirmed = window.confirm('Da li ste sigurni da želite obrisati ovaj klub?');
    if (!confirmed) return;
    this.clubService.deleteClub(c.id).subscribe({
      next: () => {
        this.loadClubs();
      },
      error: (err) => {
        console.error('Error deleting club', err);
        this.error = 'Greška pri brisanju kluba';
      }
    });
  }
}
