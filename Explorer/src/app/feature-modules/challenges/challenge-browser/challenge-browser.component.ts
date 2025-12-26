import { Component, OnInit } from '@angular/core';
import { Challenge } from '../challenge.model';
import { ChallengeService } from '../challenge.service';

@Component({
  selector: 'app-challenge-browser',
  templateUrl: './challenge-browser.component.html',
  styleUrls: ['./challenge-browser.component.css']
})
export class ChallengeBrowserComponent implements OnInit {
  challenges: Challenge[] = [];
  selectedChallenge?: Challenge;

  constructor(private challengeService: ChallengeService) { }

  ngOnInit(): void {
    this.loadChallenges();
  }

  loadChallenges(): void {
    this.challengeService.getAllForTourist().subscribe({
      next: (challenges) => {
        this.challenges = challenges;
      },
      error: (err) => {
        console.error('Error loading challenges:', err);
      }
    });
  }

  onMarkerClicked(challenge: Challenge): void {
    this.selectedChallenge = challenge;
  }

  closeInfo(): void {
    this.selectedChallenge = undefined;
  }
}
