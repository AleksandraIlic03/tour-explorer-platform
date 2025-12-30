import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChallengeService } from '../challenge.service';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { interval, Subscription, switchMap } from 'rxjs';
import { ChallengeExecution } from '../challenge-execution.model';

@Component({
  selector: 'app-challenge-execution',
  templateUrl: './challenge-execution.component.html',
  styleUrls: ['./challenge-execution.component.css']
})
export class ChallengeExecutionComponent implements OnInit, OnDestroy {
  challenge?: Challenge;
  executionId?: number;
  challengeId?: number;
  selectedLocation?: { latitude: number; longitude: number };
  private timerSubscription?: Subscription;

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

    const state = history.state;
    this.challengeId = state?.challengeId;
    
    if (this.challengeId) {
      this.loadChallenge(this.challengeId);
    }
  }

  loadChallenge(id: number): void {
  this.challengeService.getChallengeById(id).subscribe({
    next: (challenge) => {
      this.challenge = challenge;

      // KLJUČNA IZMENA: 
      // Inicijalizuj selectedLocation na lokaciju samog izazova 
      // čim se podaci učitaju sa servera.
      this.selectedLocation = { 
        latitude: challenge.latitude, 
        longitude: challenge.longitude 
      };

      if (this.challenge.type === ChallengeType.Social || this.challenge.type.toString() === 'Social') {
        console.log('Automatsko slanje inicijalne lokacije...');
        
        // Sada će sendLocation() proći "if" proveru jer selectedLocation ima vrednost
        this.startLocationTimer();
      }
    }
  });
}

// Dodaj ovu metodu koju poziva mapa iz HTML-a
onLocationSelected(location: { latitude: number, longitude: number }): void {
  this.selectedLocation = location;
  console.log('Simulirana pozicija postavljena na:', location);
  this.sendLocation(); // Šalje odmah na klik
}

sendLocation(): void {
  // Šaljemo samo ako je korisnik kliknuo na mapu i imamo ID izazova
  if (this.selectedLocation && this.challengeId) {
    this.challengeService.updateLocation(
      this.challengeId, 
      this.selectedLocation.latitude, 
      this.selectedLocation.longitude
    ).subscribe({
      next: () => {
        console.log('API update-location uspeh!');
        this.checkStatus();
      },
      error: (err) => console.error('Greška pri slanju lokacije:', err)
    });
  } else {
    console.log('Lokacija još nije izabrana na mapi.');
  }
}

startLocationTimer(): void {
  // Prvo pošalji lokaciju odmah, nemoj čekati 10 sekundi na prvi krug
  this.sendLocation();

  this.timerSubscription = interval(10000).subscribe(() => {
    console.log('10 sekundi prošlo, pozivam sendLocation()...');
    this.sendLocation();
  });
}

  checkStatus(): void {
    if (!this.executionId) return;

    // Ovde rešavamo TS7006 grešku dodavanjem (exec: ChallengeExecution)
    this.challengeService.getExecutionById(this.executionId).subscribe((exec: ChallengeExecution) => {
      if (exec.status === 'Completed') {
        alert('Challenge successfully completed with the group!');
        this.stopTimer();
        this.router.navigate(['/challenges/browse']);
      }
    });
  }

  private stopTimer(): void {
    this.timerSubscription?.unsubscribe();
  }

  ngOnDestroy(): void {
    this.stopTimer(); // Obavezno čišćenje resursa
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
