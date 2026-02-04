import { Component, Output, EventEmitter, Input, Inject, OnInit, OnDestroy } from '@angular/core';
import { ProfileFollowingService } from '../../services/profile-following.service';
import { Follower, Following } from '../../models/follower.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { filter, Observable, Subscription } from 'rxjs';
import { NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-follow-modal',
  templateUrl: './follow-modal.component.html',
  styleUrls: ['./follow-modal.component.css'],
})
export class FollowModalComponent implements OnInit, OnDestroy {
  @Input() isFollowers: boolean;
  @Output() closed = new EventEmitter<void>();

  followers: Follower[] = [];
  following: Following[] = [];

  loading = false;
  profileId!: number;
  userId: number;

  private routerSub!: Subscription;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: {
      profileId: number;
      isFollowers: boolean;
      followers: Follower[];
      following: Following[];
    },
    private followService: ProfileFollowingService,
    private authService: AuthService,
    private dialogRef: MatDialogRef<FollowModalComponent>,
    private router: Router
  ) {
    this.routerSub = this.router.events
      .pipe(filter((e) => e instanceof NavigationStart))
      .subscribe(() => this.dialogRef.close());
  }

  ngOnInit(): void {
    this.userId = this.authService.user$.value?.id;
    this.profileId = this.data.profileId;
    this.isFollowers = this.data.isFollowers;
    this.followers = this.data.followers;
    this.following = this.data.following;
  }

  ngOnDestroy(): void {
    this.routerSub.unsubscribe();
  }

  followMap = new Map<number, Observable<boolean>>();

  followExists(profileId: number): Observable<boolean> {
    if (!this.followMap.has(profileId))
      this.followMap.set(
        profileId,
        this.followService.isFollowing(this.userId, profileId)
      );

    return this.followMap.get(profileId)!;
  }

  onFollowClick(targetProfileId: number): void {
    this.followService.follow(this.userId, targetProfileId).subscribe({
      next: () => this.followMap.delete(targetProfileId),
      error: (err) => console.error(err)
    });
  }

  close() {
    this.closed.emit();
  }
}
