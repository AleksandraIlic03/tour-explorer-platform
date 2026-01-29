import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ProfileFollowingService } from 'src/app/feature-modules/stakeholders/services/profile-following.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ProfileService } from 'src/app/feature-modules/stakeholders/user-profile/profile.service';
import { forkJoin } from 'rxjs';
import { GiftsService } from '../gifts.service';

@Component({
  selector: 'app-gift-recipient-dialog',
  templateUrl: './gift-recipient-dialog.component.html',
  styleUrls: ['./gift-recipient-dialog.component.css']
})
export class GiftRecipientDialogComponent implements OnInit {
  following: { followingId: number; followingName: string }[] = [];
  filteredFollowing: { followingId: number; followingName: string }[] = [];
  loading = true;
  selectedId: number | null = null;
  message: string = '';
  search: string = '';

  constructor(
    private dialogRef: MatDialogRef<GiftRecipientDialogComponent>,
    private followService: ProfileFollowingService,
    private auth: AuthService,
    private profileService: ProfileService,
    private giftsService: GiftsService
    , @Inject(MAT_DIALOG_DATA) public data: { tourId: number }
  ) {}
  ngOnInit(): void {
    const currentUser = this.auth.user$.value;
    if (!currentUser || !currentUser.id) {
      this.loading = false;
      return;
    }
    const prefillFrom = () => {
      try {
        const key = `last_gift_recipient_${this.data?.tourId ?? 'global'}`;
        const raw = localStorage.getItem(key);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved && saved.recipientId) {
            const exists = this.following.some(f => f.followingId === saved.recipientId);
            if (exists) {
              this.selectedId = saved.recipientId;
              this.message = saved.message || '';
            }
          }
        }
      } catch (e) { /* ignore */ }
    };

    this.giftsService.getTouristFriends().subscribe({
      next: list => {
        if (list && list.length > 0) {
          this.following = list.map((f: any) => ({
            followingId: f.userId ?? f.UserId ?? f.userId,
            followingName: `${f.name || f.Name || ''}${f.surname ? ' ' + (f.surname || f.Surname) : ''}`.trim() || f.username || f.Username
          }));
          this.filteredFollowing = this.following.slice();
          prefillFrom();
          this.loading = false;
          return;
        }

        // fallback to client-side
        this.followService.getFollowing(currentUser.id).subscribe({
          next: data => {
            if (!data || data.length === 0) { this.following = []; this.loading = false; return; }
            const calls = data.map((f: any) => this.profileService.getPublicProfile(f.followingId));
            forkJoin(calls).subscribe({
              next: profiles => {
                this.following = data.map((f: any, idx: number) => {
                  const p = profiles[idx];
                  const isTourist = !!p && ((p.level && p.level > 0) || !!p.statistics || (p.experiencePoints && p.experiencePoints > 0));
                  if (!isTourist) return null as any;
                  const name = p && (p.name || p.surname) ? `${p.name || ''}${p.name && p.surname ? ' ' : ''}${p.surname || ''}`.trim() : f.followingName;
                  return { followingId: f.followingId, followingName: name };
                }).filter(Boolean) as { followingId: number; followingName: string }[];
                this.filteredFollowing = this.following.slice();
                prefillFrom();
                this.loading = false;
              },
              error: () => { this.following = []; this.loading = false; }
            });
          },
          error: () => { this.following = []; this.loading = false; }
        });
      },
      error: () => {
       
        this.followService.getFollowing(currentUser.id).subscribe({
          next: data => {
            if (!data || data.length === 0) { this.following = []; this.loading = false; return; }
            const calls = data.map((f: any) => this.profileService.getPublicProfile(f.followingId));
            forkJoin(calls).subscribe({
              next: profiles => {
                this.following = data.map((f: any, idx: number) => {
                  const p = profiles[idx];
                  const isTourist = !!p && ((p.level && p.level > 0) || !!p.statistics || (p.experiencePoints && p.experiencePoints > 0));
                  if (!isTourist) return null as any;
                  const name = p && (p.name || p.surname) ? `${p.name || ''}${p.name && p.surname ? ' ' : ''}${p.surname || ''}`.trim() : f.followingName;
                  return { followingId: f.followingId, followingName: name };
                }).filter(Boolean) as { followingId: number; followingName: string }[];
                this.filteredFollowing = this.following.slice();
                this.loading = false;
              },
              error: () => { this.following = []; this.loading = false; }
            });
          },
          error: () => { this.following = []; this.loading = false; }
        });
      }
    });
  }

  onSearchChange(value: string) {
    this.search = value || '';
    if (!this.search) {
      this.filteredFollowing = this.following.slice();
      return;
    }
    const q = this.search.toLowerCase();
    this.filteredFollowing = this.following.filter(f => (f.followingName || '').toLowerCase().includes(q));
  }

  clearSearch(event: Event) {
    event.stopPropagation();
    this.search = '';
    this.filteredFollowing = this.following.slice();
  }

  select(id: number) {
    this.selectedId = this.selectedId === id ? null : id;
    try {
      const key = `last_gift_recipient_${this.data?.tourId ?? 'global'}`;
      const cur = { recipientId: this.selectedId, message: this.message };
      localStorage.setItem(key, JSON.stringify(cur));
    } catch (e) { /* ignore */ }
  }

  confirm() {
    if (!this.selectedId) return;
    try {
      const key = `last_gift_recipient_${this.data?.tourId ?? 'global'}`;
      localStorage.setItem(key, JSON.stringify({ recipientId: this.selectedId, message: this.message }));
    } catch (e) { /* ignore */ }
    this.dialogRef.close({ recipientId: this.selectedId, message: this.message });
  }

  cancel() {
    this.dialogRef.close(null);
  }
}
