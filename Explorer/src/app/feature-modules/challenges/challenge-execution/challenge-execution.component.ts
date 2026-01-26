import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChallengeService } from '../challenge.service';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { interval, Subscription } from 'rxjs';
import { ChallengeExecution } from '../challenge-execution.model';
import { ToastService } from '../../../shared/toasts/toast.service';
import { Monument } from '../../administration/models/monument.model';

@Component({
  selector: 'app-challenge-execution',
  templateUrl: './challenge-execution.component.html',
  styleUrls: ['./challenge-execution.component.css']
})
export class ChallengeExecutionComponent implements OnInit, OnDestroy {
  challenge?: Challenge;
  executionId?: number;
  challengeId?: number;
  selectedLocation?: { latitude: number; longitude: number }; // Trenutna pozicija korisnika
  userStartLocation?: { latitude: number; longitude: number }; // Početna pozicija korisnika
  targetLocation?: { latitude: number; longitude: number }; // Ciljna lokacija (challenge location)
  targetMarker: Monument[] = []; // Marker za prikaz ciljne lokacije
  private timerSubscription?: Subscription;
  private locationCheckSubscription?: Subscription;
  private completionTimerSubscription?: Subscription;
  isInTargetArea: boolean = false;
  secondsInArea: number = 0;
  distanceToTarget: number = 0;
  challengeImageUrl?: string;
  private isAbandoning: boolean = false;
  private isCompleting: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private challengeService: ChallengeService,
    private toastService: ToastService
  ) { }

  goBack(): void {
    if (!this.isCompleting && !this.isAbandoning) {
      this.abandonChallenge();
    } else {
      this.router.navigate(['/challenges/browse']);
    }
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.executionId = +params['id'];
      }
    });

    const state = history.state;
    this.challengeId = state?.challengeId;
    
    // Primi početnu lokaciju korisnika iz state-a
    if (state?.userStartLocation) {
      this.userStartLocation = {
        latitude: state.userStartLocation.latitude,
        longitude: state.userStartLocation.longitude
      };
      this.selectedLocation = {
        latitude: state.userStartLocation.latitude,
        longitude: state.userStartLocation.longitude
      };
      console.log('Početna lokacija korisnika:', this.userStartLocation);
    }
    
    if (this.challengeId) {
      this.loadChallenge(this.challengeId);
    }
  }

  loadChallenge(id: number): void {
    this.challengeService.getChallengeById(id).subscribe({
      next: (challenge) => {
        this.challenge = challenge;

        // Postavi URL slike za challenge
        if (challenge.imageUrl) {
          this.challengeImageUrl = this.challengeService.getFullImageUrl(challenge.imageUrl);
        }

        // Ciljna lokacija je lokacija challenge-a
        this.targetLocation = { 
          latitude: challenge.latitude, 
          longitude: challenge.longitude 
        };

        // Kreiraj marker za ciljnu lokaciju
        this.targetMarker = [{
          name: '🎯 Target',
          description: challenge.description || 'Reach this location to complete the challenge',
          location: {
            latitude: challenge.latitude,
            longitude: challenge.longitude
          },
          year: 0,
          status: 'Active'
        }];

        // Za Social challenge, postavi korisnika na challenge lokaciju
        if (this.challenge.type === ChallengeType.Social || this.challenge.type.toString() === 'Social') {
          this.selectedLocation = { 
            latitude: challenge.latitude, 
            longitude: challenge.longitude 
          };
          console.log('Automatsko slanje inicijalne lokacije za Social challenge...');
          this.startLocationTimer();
        }
        
        // Za Location challenge, pokreći tracking
        if (this.challenge.type === ChallengeType.Location || this.challenge.type.toString() === 'Location') {
          console.log('Pokretanje Location challenge praćenja...');
          // Proveri da li imamo početnu lokaciju
          if (!this.userStartLocation) {
            console.warn('Početna lokacija nije prosleđena! Koristim podrazumevanu.');
            this.userStartLocation = {
              latitude: 45.2396,
              longitude: 19.8227
            };
            this.selectedLocation = { ...this.userStartLocation };
          }
          this.startLocationTracking();
        }
      }
    });
  }

  onLocationSelected(location: { latitude: number, longitude: number }): void {
    this.selectedLocation = location;
    console.log('Simulirana pozicija postavljena na:', location);
    // Ne šalji lokaciju za Location challenge, samo prati udaljenost
    if (this.challenge?.type === ChallengeType.Social || this.challenge?.type.toString() === 'Social') {
      this.sendLocation();
    }
  }

  sendLocation(): void {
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
    this.sendLocation();

    this.timerSubscription = interval(10000).subscribe(() => {
      console.log('10 sekundi prošlo, pozivam sendLocation()...');
      this.sendLocation();
    });
  }

  startLocationTracking(): void {
    // Provera svakih 1 sekundu
    this.locationCheckSubscription = interval(1000).subscribe(() => {
      this.checkLocationProximity();
    });
  }

  checkLocationProximity(): void {
    if (!this.targetLocation || !this.selectedLocation) return;

    const targetLat = this.targetLocation.latitude;
    const targetLon = this.targetLocation.longitude;
    const currentLat = this.selectedLocation.latitude;
    const currentLon = this.selectedLocation.longitude;

    // Haversine formula za računanje udaljenosti
    const distance = this.calculateDistance(currentLat, currentLon, targetLat, targetLon);
    this.distanceToTarget = distance;

    console.log(`Udaljenost od cilja: ${distance.toFixed(2)} metara`);

    if (distance <= 5) {
      // Korisnik je u krugu od 5 metara
      if (!this.isInTargetArea) {
        console.log('Korisnik je ušao u ciljnu oblast!');
        this.isInTargetArea = true;
        this.secondsInArea = 0;
        this.startCompletionTimer();
      }
    } else {
      // Korisnik je napustio krug
      if (this.isInTargetArea) {
        console.log('Korisnik je napustio ciljnu oblast!');
        this.isInTargetArea = false;
        this.secondsInArea = 0;
        this.stopCompletionTimer();
      }
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Radijus Zemlje u metrima
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  startCompletionTimer(): void {
    this.completionTimerSubscription = interval(1000).subscribe(() => {
      this.secondsInArea++;
      console.log(`Vreme u ciljnoj oblasti: ${this.secondsInArea} sekundi`);
      
      if (this.secondsInArea >= 10) {
        console.log('10 sekundi u ciljnoj oblasti! Automatsko završavanje izazova...');
        this.stopCompletionTimer();
        this.stopLocationTracking();
        this.completeChallenge();
      }
    });
  }

  stopCompletionTimer(): void {
    this.completionTimerSubscription?.unsubscribe();
    this.completionTimerSubscription = undefined;
  }

  stopLocationTracking(): void {
    this.locationCheckSubscription?.unsubscribe();
    this.locationCheckSubscription = undefined;
  }

  checkStatus(): void {
    if (!this.executionId) return;

    this.challengeService.getExecutionById(this.executionId).subscribe((exec: ChallengeExecution) => {
      if (exec.status === 'Completed') {
        this.stopTimer();
        
        // Sačuvaj podatke pre čišćenja
        const challengeName = this.challenge?.name || 'Challenge';
        const experiencePoints = this.challenge?.experiencePoints || 0;
        
        // Očisti sve resurse pre navigacije
        this.cleanupResources();
        
        this.router.navigate(['/challenges/browse']).then(() => {
          this.toastService.success(
            `🎉 ${challengeName} completed with the group! You earned ${experiencePoints} XP`,
            5000
          );
        });
      }
    });
  }

  private stopTimer(): void {
    this.timerSubscription?.unsubscribe();
  }

  ngOnDestroy(): void {
    // When component is destroyed (navigating away), abandon the challenge if it's still active
    // Note: This won't fire on page refresh, only when navigating to another route
    if (this.executionId && !this.isCompleting && !this.isAbandoning) {
      this.abandonChallengeSync();
    }
    this.stopTimer();
    this.stopLocationTracking();
    this.stopCompletionTimer();
  }

  completeChallenge(): void {
    if (!this.executionId) return;

    this.isCompleting = true;
    // Sačuvaj podatke pre čišćenja
    const challengeName = this.challenge?.name || 'Challenge';
    const experiencePoints = this.challenge?.experiencePoints || 0;
    
    // Očisti resurse prvo
    this.cleanupResources();

    this.challengeService.completeChallenge(this.executionId).subscribe({
      next: () => {
        console.log('Challenge completed successfully');
        // Dodaj mali delay da se osigura da je sve očišćeno pre navigacije
        setTimeout(() => {
          this.router.navigate(['/challenges/browse']).then(() => {
            this.toastService.success(
              `🎉 ${challengeName} completed! You earned ${experiencePoints} XP`,
              5000
            );
          });
        }, 100);
      },
      error: (err) => {
        console.error('Error completing challenge:', err);
        this.toastService.error('Failed to complete challenge. Please try again');
        this.isCompleting = false;
      }
    });
  }

  abandonChallenge(): void {
    if (!this.executionId || this.isAbandoning) return;

    this.isAbandoning = true;
    // Očisti resurse prvo
    this.cleanupResources();
    
    this.challengeService.abandonChallenge(this.executionId).subscribe({
      next: () => {
        console.log('Challenge abandoned');
        // Dodaj mali delay da se osigura da je sve očišćeno pre navigacije
        setTimeout(() => {
          this.router.navigate(['/challenges/browse']);
        }, 100);
      },
      error: (err) => {
        console.error('Error abandoning challenge:', err);
        this.isAbandoning = false;
      }
    });
  }

  private abandonChallengeSync(): void {
    if (!this.executionId || this.isAbandoning) return;

    this.isAbandoning = true;
    // Make synchronous call for abandon when leaving page
    this.challengeService.abandonChallenge(this.executionId).subscribe({
      next: () => {
        console.log('Challenge abandoned on page leave');
      },
      error: (err) => {
        console.error('Error abandoning challenge on page leave:', err);
      }
    });
  }

  private cleanupResources(): void {
    // Zaustavi sve timere
    this.stopTimer();
    this.stopLocationTracking();
    this.stopCompletionTimer();
    
    // Očisti marker i lokacije
    this.targetMarker = [];
    this.selectedLocation = undefined;
    this.targetLocation = undefined;
    this.userStartLocation = undefined;
    
    // Očisti challenge podatke
    this.challengeImageUrl = undefined;
    
    // Resetuj flag-ove
    this.isInTargetArea = false;
    this.secondsInArea = 0;
    this.distanceToTarget = 0;
    
    // Postavi challenge na undefined kao poslednje
    // da bi triggero ngIf i uklonio mapu iz DOM-a
    this.challenge = undefined;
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
