import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-challenge-list',
  templateUrl: './challenge-list.component.html',
  styleUrls: ['./challenge-list.component.css']
})
export class ChallengeListComponent implements OnInit {
  challenges: Challenge[] = [];
  totalCount: number = 0;
  page: number = 0;
  pageSize: number = 10;

  ChallengeStatus = ChallengeStatus;
  ChallengeType = ChallengeType;

  userLevel: number;
  isTourist: boolean = false;
  currentUserId: number;

  constructor(
    private challengeService: ChallengeService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (!user) return;
      this.isTourist = user.role?.toLowerCase() === 'tourist';
      this.userLevel = user.level;
      this.currentUserId = user.id;

      this.loadChallenges();
    });
  }


  loadChallenges(): void {
  if (this.isTourist) {
    // Koristimo novi endpoint za turiste
    this.challengeService.getMyChallenges().subscribe({
      next: (result: Challenge[]) => {
        this.challenges = result;
        this.totalCount = result.length;
      },
      error: (err) => console.error('Error loading my challenges:', err)
    });
  } else {
    this.challengeService.getAll(this.page, this.pageSize).subscribe({
      next: (result: PagedResults<Challenge>) => {
        this.challenges = result.results;
        this.totalCount = result.totalCount;
      },
      error: (err) => console.error('Error loading all challenges:', err)
    });
  }
}

  onCreateNew(): void {
    if (this.isTourist && this.userLevel < 10) {
      alert("You need to be level 10 or higher to create a challenge.");
      return;
    }

    const path = ['form']; 
    this.router.navigate(path, { relativeTo: this.route });

  }

  onEdit(challenge: Challenge): void {
    if (this.isTourist) {
      this.router.navigate(['/tourist/challenges/form', challenge.id]);
    } else {
      this.router.navigate(['/administration/challenges/form', challenge.id]);
    }
  }


  onDelete(id: number): void {
    if (confirm('Are you sure you want to delete this challenge?')) {
      this.challengeService.delete(id!).subscribe({
        next: () => {
          this.loadChallenges();
        },
        error: (err) => {
          console.error('Error deleting challenge:', err);
        }
      });
    }
  }

  getStatusLabel(status: ChallengeStatus): string {
    const labels: { [key in ChallengeStatus]: string } = {
      [ChallengeStatus.Draft]: 'Draft',
      [ChallengeStatus.Active]: 'Active',
      [ChallengeStatus.Archived]: 'Archived',
      [ChallengeStatus.Pending]: 'Pending'
    };
    return labels[status];
  }

  getTypeLabel(type: ChallengeType): string {
    const labels: { [key in ChallengeType]: string } = {
      [ChallengeType.Social]: 'Social',
      [ChallengeType.Location]: 'Location',
      [ChallengeType.Misc]: 'Miscellaneous'
    };
    return labels[type];
  }

  getStatusClass(status: ChallengeStatus): string {
    const classes: { [key in ChallengeStatus]: string } = {
      [ChallengeStatus.Draft]: 'status-draft',
      [ChallengeStatus.Active]: 'status-active',
      [ChallengeStatus.Archived]: 'status-archived',
      [ChallengeStatus.Pending]: 'status-pending'
    };
    return classes[status];
  }
}
