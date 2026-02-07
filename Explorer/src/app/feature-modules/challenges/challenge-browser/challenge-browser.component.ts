import { Component, OnInit, ChangeDetectorRef, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Challenge } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { ChallengeExecution } from '../challenge-execution.model';
import { interval, Subject, Subscription, takeUntil } from 'rxjs';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ProfileService } from '../../stakeholders/user-profile/profile.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';
import { MatDialog } from '@angular/material/dialog';
import { TourManualModalComponent } from 'src/app/feature-modules/tour-manual/tour-manual-modal/tour-manual-modal.component';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';


@Component({
  selector: 'app-challenge-browser',
  templateUrl: './challenge-browser.component.html',
  styleUrls: ['./challenge-browser.component.css']
})
export class ChallengeBrowserComponent implements OnInit, OnDestroy {
  challenges: Challenge[] = [];
  filteredChallenges: Challenge[] = [];
  selectedChallenge?: Challenge;
  userLocation?: { latitude: number; longitude: number };
  showActivationModal = false;
  showSearchModal = false;
  challengeToActivate?: Challenge;
  initialLocation?: { latitude: number; longitude: number };
  activeExecution?: ChallengeExecution | null;
  remainingTime: number = 0;
  private timerSubscription?: Subscription;
  private readonly ABANDON_TIME_MS = 15 * 60 * 1000; // 15 minutes
  userLevel: number = 0;
  
  // Search and filter properties
  searchQuery: string = '';
  selectedType: string | null = null;
  selectedDistance: number | null = null;
  selectedXP: number | null = null;
  mapViewLocation?: { latitude: number; longitude: number };
  panToMarkers: any[] = [];
  isPremium = false;

  isDestroyed = false;
  private destroy$ = new Subject<void>();
  private userSubscription?: Subscription;
  private premiumSubscription?: Subscription;

  @ViewChild(MapComponent) mapComponent?: MapComponent;

  constructor(
    private challengeService: ChallengeService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private profileService: ProfileService,
    private premiumService: PremiumService,
    private dialog: MatDialog,
    private tourDisplayService: TourDisplayService
  ) { }

  ngOnInit(): void {
    this.premiumSubscription = this.premiumService.getStatus().subscribe({
      next: s => this.isPremium = s,
      error: () => this.isPremium = false
    });
    // Reset state when component initializes
    this.challenges = [];
    this.selectedChallenge = undefined;
    this.userLocation = undefined;
    this.showActivationModal = false;
    this.challengeToActivate = undefined;
    
    // Get user level from profile
    this.userSubscription = this.authService.user$.subscribe(user => {
      if (user) {
        this.profileService.getProfile(user.id).pipe(takeUntil(this.destroy$)).subscribe({
          next: (profile) => {
            this.userLevel = profile.level || 0;
            if (!this.isDestroyed)
              this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error loading user profile:', err);
            this.userLevel = 0;
          }
        });
      }
    });
    
    setTimeout(() => {
      if (this.isDestroyed) return;

      this.initialLocation = {
        latitude: 44.8178,
        longitude: 20.4051
      };
      this.loadChallenges();
      this.cdr.detectChanges();
    }, 50);

    this.tourDisplayService.getManualStatus('challengebrowser').pipe(takeUntil(this.destroy$)).subscribe(res => {
      if (!res.seen) {
        this.dialog.open(TourManualModalComponent, {
          data: { slides: this.challengeManualSlides },
          width: '80%',
          maxWidth: '900px'
        });

        this.tourDisplayService.markManualAsSeen('challengebrowser').pipe(takeUntil(this.destroy$)).subscribe();
      }
    });

  }

  openChallengeManual(): void {
    this.tourDisplayService.getManualStatus('challengebrowser').pipe(takeUntil(this.destroy$)).subscribe(res => {
      this.dialog.open(TourManualModalComponent, {
        data: { slides: this.challengeManualSlides },
        width: '80%',
        maxWidth: '900px'
      });

      if (!res.seen) {
        this.tourDisplayService.markManualAsSeen('challengebrowser').pipe(takeUntil(this.destroy$)).subscribe();
      }
    });
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    
    this.destroy$.next();
    this.destroy$.complete();
    
    this.userSubscription?.unsubscribe();
    this.premiumSubscription?.unsubscribe();

    // Stop timer first
    this.stopTimer();
    
    // Explicitly trigger map cleanup if it exists
    if (this.mapComponent && this.mapComponent.map) {
      try {
        this.mapComponent.map.off();
        this.mapComponent.map.remove();
      } catch (e) {
        console.warn('Error cleaning up map in challenge browser:', e);
      }
    }
    
    // Clean up component state
    this.challenges = [];
    this.selectedChallenge = undefined;
    this.userLocation = undefined;
    this.initialLocation = undefined;
  }

  startTimer(): void {
    if (!this.activeExecution?.startedAt) return;

    this.stopTimer();

    const startTime = new Date(this.activeExecution.startedAt).getTime();
    
    this.timerSubscription = interval(1000).subscribe(() => {
      const now = Date.now();
      const elapsed = now - startTime;
      const remaining = this.ABANDON_TIME_MS - elapsed;

      if (remaining <= 0) {
        this.abandonExpiredChallenge();
      } else {
        this.remainingTime = Math.floor(remaining / 1000);
        this.cdr.detectChanges();
      }
    });
  }

  stopTimer(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
      this.timerSubscription = undefined;
    }
  }

  abandonExpiredChallenge(): void {
    if (!this.activeExecution?.id) return;

    this.challengeService.abandonChallenge(this.activeExecution.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.activeExecution = null;
        this.remainingTime = 0;
        this.stopTimer();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error abandoning expired challenge:', err);
      }
    });
  }

  continueChallenge(): void {
    if (!this.activeExecution?.challengeId) return;

    this.stopTimer();
    this.router.navigate(['/challenge-execution', this.activeExecution.id]);
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  getChallengeTypeIcon(type: string): string {
    switch (type) {
      case 'Social':
        return 'people';
      case 'Location':
        return 'place';
      case 'TimeBased':
        return 'timer';
      case 'Community':
        return 'diversity_3';
      case 'Misc':
        return 'category';
      default:
        return 'star';
    }
  }

  challengeManualSlides = [
    {
      image: 'assets/images/manuals/challenges1.png',
      text: 'Browse available challenges directly on the map. Each marker represents a challenge you can complete.'
    },
    {
      image: 'assets/images/manuals/challenges2.png',
      text: 'Click on a challenge marker to see details like experience points and description.'
    },
    {
      image: 'assets/images/manuals/challenges3.png',
      
      text: 'Move to a challenge location. When you are close enough, you will be able to start the challenge.'
    },
    {
      image: 'assets/images/manuals/challenges4.png',
      text: 'Start the challenge and earn XP. Premium users earn double XP!'
    }
  ];


  loadChallenges(): void {
    this.challengeService.getAllForTourist().pipe(takeUntil(this.destroy$)).subscribe({
      next: (challenges) => {
        this.challenges = challenges;
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading challenges:', err);
      }
    });
  }

  openSearchModal(): void {
    this.showSearchModal = true;
    this.applyFilters();
  }

  closeSearchModal(): void {
    this.showSearchModal = false;
    this.searchQuery = '';
    this.selectedType = null;
    this.selectedDistance = null;
    this.selectedXP = null;
  }

  selectType(type: string | null): void {
    this.selectedType = type;
    this.applyFilters();
  }

  selectDistance(distance: number | null): void {
    this.selectedDistance = distance;
    this.applyFilters();
  }

  selectXP(xp: number | null): void {
    this.selectedXP = xp;
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.challenges];

    // Apply search query
    if (this.searchQuery && this.searchQuery.trim() !== '') {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(query) || 
        (c.description && c.description.toLowerCase().includes(query))
      );
    }

    // Apply type filter
    if (this.selectedType !== null) {
      filtered = filtered.filter(c => c.type === this.selectedType);
    }

    // Apply distance filter
    if (this.selectedDistance !== null) {
      const referenceLocation = this.userLocation || this.initialLocation;
      if (referenceLocation) {
        filtered = filtered.filter(c => {
          const distance = this.calculateDistance(
            referenceLocation.latitude,
            referenceLocation.longitude,
            c.latitude,
            c.longitude
          );
          return distance <= (this.selectedDistance! * 1000); // Convert km to meters
        });
      }
    }

    // Apply XP filter
    if (this.selectedXP !== null) {
      filtered = filtered.filter(c => c.experiencePoints < this.selectedXP!);
    }

    this.filteredChallenges = filtered;
  }

  getDistanceText(challenge: Challenge): string {
    const referenceLocation = this.userLocation || this.initialLocation;
    if (!referenceLocation) return 'Unknown';
    
    const distance = this.calculateDistance(
      referenceLocation.latitude,
      referenceLocation.longitude,
      challenge.latitude,
      challenge.longitude
    );
    
    const km = distance / 1000;
    if (km < 1) {
      return `${Math.round(distance)} m`;
    } else {
      return `${km.toFixed(1)} km`;
    }
  }

  navigateToChallenge(challenge: Challenge): void {
    this.closeSearchModal();
    // Show the info panel for this challenge (same as clicking on map pin)
    this.selectedChallenge = challenge;
    // Pan to challenge location at max zoom
    if (this.mapComponent) {
      this.mapComponent.panToLocation(challenge.latitude, challenge.longitude, 18);
    }
    this.cdr.detectChanges();
  }

  getMapCenter(): { latitude: number; longitude: number } {
    // Always return the user's initial location, never change it
    return this.initialLocation!;
  }

  onMarkerClicked(challenge: Challenge): void {
    this.selectedChallenge = challenge;
  }

  onChallengeClicked(challenge: Challenge): void {
    // Same behavior as clicking from search - show the info panel
    this.selectedChallenge = challenge;
  }

  closeInfo(): void {
    this.selectedChallenge = undefined;
  }

  onLocationSelected(location: { latitude: number; longitude: number }): void {
    this.userLocation = location;
    this.applyFilters(); // Reapply filters with new location
    this.checkNearbyActivatableChallenges();
  }

  checkNearbyActivatableChallenges(): void {
    if (!this.userLocation) return;

    for (const challenge of this.challenges) {
      const distance = this.calculateDistance(
        this.userLocation.latitude,
        this.userLocation.longitude,
        challenge.latitude,
        challenge.longitude
      );

      const activationLimit = challenge.radiusInMeters || 20;

      if (distance <= activationLimit) {
        this.challengeToActivate = challenge;
        this.showActivationModal = true;
        break;
      }
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  startChallenge(): void {
    if (!this.challengeToActivate || !this.challengeToActivate.id) return;

    const challengeId = this.challengeToActivate.id;
    this.closeActivationModal();

    this.challengeService.startChallenge(challengeId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (execution) => {
        // Navigate with executionId and pass challengeId and userLocation in state
        this.router.navigate(['/challenges/execution', execution.id], {
          state: { 
            challengeId: execution.challengeId,
            userStartLocation: this.userLocation // Prosledi početnu lokaciju korisnika
          }
        });
      },
      error: (err) => {
        console.error('Error starting challenge:', err);
        // Fallback navigation if API fails
        this.router.navigate(['/challenges/browse']);
      }
    });
  }

  closeActivationModal(): void {
    this.showActivationModal = false;
    this.challengeToActivate = undefined;
  }

  canCreateChallenge(): boolean {
    return this.userLevel >= 10;
  }

  navigateToCreateChallenge(): void {
    this.router.navigate(['/tourist/challenges']);
  }
}
