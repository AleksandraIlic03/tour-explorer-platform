import { Component, OnInit } from '@angular/core';
import { ClubService } from '../club.service';

@Component({
  selector: 'app-club-list',
  templateUrl: './club-list.component.html',
  styleUrls: ['./club-list.component.css']
})
export class ClubListComponent implements OnInit {
  clubs: any[] = [];
  loading = false;
  error: string | null = null;
  imageIndexes: Record<string | number, number> = {};

  constructor(private clubService: ClubService) { }

  ngOnInit(): void {
    this.loadClubs();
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
        console.error('Error loading clubs', err);
        this.error = err?.message || 'Greška pri učitavanju klubova';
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
}
