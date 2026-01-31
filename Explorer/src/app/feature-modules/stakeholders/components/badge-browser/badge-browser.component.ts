import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Badge, BadgeRole, BadgeRank } from '../../models/badge.model';
import { BadgeService } from '../../services/badge.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-badge-browser',
  templateUrl: './badge-browser.component.html',
  styleUrls: ['./badge-browser.component.css']
})
export class BadgeBrowserComponent implements OnInit {
  allBadges: Badge[] = [];
  filteredBadges: Badge[] = [];
  searchText: string = '';
  selectedRole: BadgeRole | null = null;
  selectedRank: BadgeRank | null = null;
  selectedOwnership: 'all' | 'owned' | 'not-owned' = 'all';
  isLoading = true;

  BadgeRole = BadgeRole;
  BadgeRank = BadgeRank;

  roles = [
    { value: null, label: 'All Roles' },
    { value: BadgeRole.Tourist, label: 'Tourist' },
    { value: BadgeRole.Author, label: 'Author' }
  ];

  ranks = [
    { value: null, label: 'All Ranks' },
    { value: BadgeRank.Bronze, label: 'Bronze' },
    { value: BadgeRank.Silver, label: 'Silver' },
    { value: BadgeRank.Gold, label: 'Gold' },
    { value: BadgeRank.Epic, label: 'Epic' }
  ];

  ownershipOptions = [
    { value: 'all', label: 'All Badges' },
    { value: 'owned', label: 'Owned' },
    { value: 'not-owned', label: 'Not Owned' }
  ];

  constructor(
    public dialogRef: MatDialogRef<BadgeBrowserComponent>,
    private badgeService: BadgeService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadBadges();
  }

  loadBadges(): void {
    let badgeObservable;

    if (this.selectedOwnership === 'owned') {
      badgeObservable = this.badgeService.getOwned();
    } else if (this.selectedOwnership === 'not-owned') {
      badgeObservable = this.badgeService.getNotOwned();
    } else {
      badgeObservable = this.badgeService.getAll();
    }

    badgeObservable.subscribe({
      next: (badges) => {
        this.allBadges = badges;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading badges:', err);
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredBadges = this.allBadges.filter(badge => {
      const matchesText = !this.searchText || 
        badge.name.toLowerCase().includes(this.searchText.toLowerCase());
      
      const matchesRole = this.selectedRole === null || badge.role === this.selectedRole || badge.role === BadgeRole.Global;
      const matchesRank = this.selectedRank === null || badge.rank === this.selectedRank;

      return matchesText && matchesRole && matchesRank;
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onRoleChange(): void {
    this.applyFilters();
  }

  onRankChange(): void {
    this.applyFilters();
  }

  onOwnershipChange(): void {
    this.isLoading = true;
    this.loadBadges();
  }

  getBadgeImageUrl(badge: Badge): string {
    return this.badgeService.getFullImageUrl(badge.imagePath);
  }

  getRoleName(role: BadgeRole | undefined): string {
    if (role === undefined || role === null) return 'Unknown';
    return BadgeRole[role];
  }

  getRankName(rank: BadgeRank | undefined): string {
    if (rank === undefined || rank === null) return 'Unknown';
    return BadgeRank[rank];
  }

  close(): void {
    this.dialogRef.close();
  }
}
