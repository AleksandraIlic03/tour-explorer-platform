import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChallengeService } from '../challenge.service';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';

@Component({
  selector: 'app-challenge-execution',
  templateUrl: './challenge-execution.component.html',
  styleUrls: ['./challenge-execution.component.css']
})
export class ChallengeExecutionComponent implements OnInit {
  challenge?: Challenge;
  executionId?: number;
  challengeId?: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private challengeService: ChallengeService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.executionId = +params['id'];
      }
    });

    // Get challengeId from navigation state using history
    const state = history.state;
    this.challengeId = state?.challengeId;
    
    if (this.challengeId) {
      this.loadChallenge(this.challengeId);
    } else {
      console.warn('No challengeId found in navigation state');
    }
  }

  loadChallenge(id: number): void {
    this.challengeService.getChallengeById(id).subscribe({
      next: (challenge) => {
        this.challenge = challenge;
      },
      error: (err) => {
        console.error('Error loading challenge:', err);
      }
    });
  }

  completeChallenge(): void {
    if (!this.executionId) return;

    this.challengeService.completeChallenge(this.executionId).subscribe({
      next: () => {
        console.log('Challenge completed successfully');
        this.router.navigate(['/challenges/browse']);
      },
      error: (err) => {
        console.error('Error completing challenge:', err);
      }
    });
  }

  abandonChallenge(): void {
    if (!this.executionId) return;

    this.challengeService.abandonChallenge(this.executionId).subscribe({
      next: () => {
        console.log('Challenge abandoned');
        this.router.navigate(['/challenges/browse']);
      },
      error: (err) => {
        console.error('Error abandoning challenge:', err);
      }
    });
  }

  getChallengeTypeLabel(type: ChallengeType): string {
    switch (type) {
      case ChallengeType.Social:
        return 'Social';
      case ChallengeType.Location:
        return 'Location';
      case ChallengeType.Misc:
        return 'Miscellaneous';
      default:
        return 'Unknown';
    }
  }
}
