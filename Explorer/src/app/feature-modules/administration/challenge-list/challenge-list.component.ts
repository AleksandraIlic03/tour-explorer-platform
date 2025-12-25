import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Challenge, ChallengeStatus, ChallengeType } from '../model/challenge.model';
import { ChallengeService } from '../challenge.service';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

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

  constructor(
    private challengeService: ChallengeService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadChallenges();
  }

  loadChallenges(): void {
    this.challengeService.getAll(this.page, this.pageSize).subscribe({
      next: (result: PagedResults<Challenge>) => {
        this.challenges = result.results;
        this.totalCount = result.totalCount;
      },
      error: (err) => {
        console.error('Error loading challenges:', err);
      }
    });
  }

  onCreateNew(): void {
    this.router.navigate(['/administration/challenges/form']);
  }

  onEdit(challenge: Challenge): void {
    this.router.navigate(['/administration/challenges/form', challenge.id]);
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
      [ChallengeStatus.Archived]: 'Archived'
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
      [ChallengeStatus.Archived]: 'status-archived'
    };
    return classes[status];
  }
}
