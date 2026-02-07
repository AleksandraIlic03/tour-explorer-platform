import { Component, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourExecutionService } from '../../services/tour-execution.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { CheckProximityResult } from '../../models/check-proximity.model';
import { KeypointInfo } from '../../models/keypoint-info.model';
import { ConfirmService, ConfirmOptions } from '../../../../shared/toasts/confirm.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { MatDialog } from '@angular/material/dialog';
import { TourManualModalComponent } from 'src/app/feature-modules/tour-manual/tour-manual-modal/tour-manual-modal.component';
import { TourManualSlide } from 'src/app/feature-modules/tour-display/models/tour-manual.model';
import { MonumentService } from 'src/app/feature-modules/tour-map/services/monument.service';
import { FacilitiesService } from 'src/app/feature-modules/tour-map/services/facilities.service';
import { Monument } from 'src/app/feature-modules/administration/models/monument.model';
import { Facility } from 'src/app/feature-modules/administration/models/facility.model';

@Component({
  selector: 'app-session-view',
  templateUrl: './session-view.component.html',
  styleUrls: ['./session-view.component.css']
})
export class SessionViewComponent implements AfterViewInit {

  @ViewChild(MapComponent) mapComponent!: MapComponent;

  executionId?: number;
  nextKeypointLocation?: { latitude: number; longitude: number };
  tourId!: number;
  nextKeypoint?: KeypointInfo;
  selectedKeypoint?: KeypointInfo;
  showReviewPrompt = false;
  isChatOpen = false;
  
  allMonuments: Monument[] = [];
  allFacilities: Facility[] = [];
  nearbyMonuments: Monument[] = [];
  nearbyFacilities: Facility[] = [];
  currentUserLocation?: { latitude: number; longitude: number };


  constructor(
    private route: ActivatedRoute,
    private tourService: TourExecutionService,
    private router: Router,
    private confirmService: ConfirmService,
    private toastService: ToastService,
    private tourDisplayService: TourDisplayService, 
    private dialog: MatDialog,
    private monumentService: MonumentService,
    private facilitiesService: FacilitiesService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.tourId = Number(params.get('tourId'));
      if (this.tourId) {
        this.startSession();
      }
    });
    
    this.monumentService.getAllMonuments().subscribe(monuments => {
      this.allMonuments = monuments;
    });
    
    this.facilitiesService.getAllFacilities().subscribe(facilities => {
      this.allFacilities = facilities;
    });
    
    this.tourDisplayService.getManualStatus('tourexemanual').subscribe(res => {
      if (!res.seen) {
        this.dialog.open(TourManualModalComponent, {
          data: { slides: this.tourExecutionSlides },
          width: '80%',
          maxWidth: '900px'
        });
        this.tourDisplayService.markManualAsSeen('tourexemanual').subscribe();
      }
    });
  }

  ngAfterViewInit(): void {
    // Map component is now ready
  }

  startSession() {
    this.tourService.start(this.tourId).subscribe(result => {
      this.executionId = result.executionId;
      this.toastService.info('Tour is now active');

      const kp = result.nextKeyPoint;

      if (kp) {
        this.nextKeypoint = kp;
        this.nextKeypointLocation = kp.location;
        this.mapComponent.updateRoute(undefined, kp);
      }
    });
  }

  onKeypointClicked(kp: KeypointInfo) {
    this.selectedKeypoint = kp;
  }


  onUserMoved(location: { latitude: number; longitude: number }): void {
    if (!this.executionId) return;
    
    this.currentUserLocation = location;
    
    this.nearbyMonuments = this.filterNearbyItems(this.allMonuments, location, 3000);
    this.nearbyFacilities = this.filterNearbyFacilities(this.allFacilities, location, 3000);

    this.tourService.checkProximity(this.executionId, location).subscribe((res: CheckProximityResult) => {

      if (this.nextKeypoint) {
        this.mapComponent.updateRoute(location, this.nextKeypoint);
      }

      if (res.isNearKeyPoint) {
        if (res.unlockedSecret && res.secretText) {
          this.toastService.info('Secret for this keypoint is unlocked');
          if (this.nextKeypoint) {
            this.nextKeypoint.unlocked = true;
            this.nextKeypoint.secret = res.secretText;
            this.selectedKeypoint = this.nextKeypoint;
          }
        }

        if (res.nextKeyPoint) {
          this.nextKeypoint = res.nextKeyPoint;
          this.nextKeypointLocation = res.nextKeyPoint.location;
          this.mapComponent.updateRoute(location, this.nextKeypoint);
        }

        if (!res.nextKeyPoint) {
          this.nextKeypoint = undefined;
          this.nextKeypointLocation = undefined;
          this.toastService.info('You have reached the last keypoint! You may now finish the tour');
        }
      }
    });
  }

  async completeSession() {
    if (!this.executionId) return;

    const options: ConfirmOptions = {
      title: 'Finish Tour',
      icon: 'flag',
      message: 'Are you sure you want to finish this tour?',
      confirmText: 'Finish',
      cancelText: 'Cancel'
    };

    const confirmed = await this.confirmService.confirm(options);

    if (confirmed) {
      this.tourService.complete(this.executionId!)
        .subscribe(() => {
          this.toastService.success('Tour completed successfully');
          this.reviewSession();
          // Proveri za nove badge-ove odmah
          setTimeout(() => {
            const badgeService = (window as any).badgeNotificationService;
            if (badgeService) badgeService.checkForNewBadges();
          }, 500);
        });
    };
  }

  async abandonSession() {
    if (!this.executionId) return;

    const options: ConfirmOptions = {
      title: 'Abandon Tour',
      icon: 'directions_run',
      message: 'Are you sure you want to abandon this tour?',
      confirmText: 'Yes',
      cancelText: 'No'
    };

    const confirmed = await this.confirmService.confirm(options);
    if (confirmed) {
      this.tourService.abandon(this.executionId!)
        .subscribe(() => {
          this.toastService.success('Tour abandoned');
          this.router.navigate(['/home']);
        });
    }
  }

  async reviewSession() {
    if (!this.tourId) return;

    const options: ConfirmOptions = {
      title: 'Rate Tour',
      icon: 'star_half',
      message: 'You completed this tour.\nDo you wish to leave a review?',
      confirmText: 'Yes',
      cancelText: 'No'
    };

    const confirmed = await this.confirmService.confirm(options);

    if (confirmed)
      this.goToReview();
    else
      this.cancelReview();
  }

  goToReview() {
    this.router.navigate(['public/tours', this.tourId]);
  }

  cancelReview() {
    this.showReviewPrompt = false;
    this.router.navigate(['/my-tours']);
  }

  tourExecutionSlides: TourManualSlide[] = [
    { image: 'assets/images/manuals/exemanual1.png', text: 'The first pin you will see on the map upon starting the tour is the location of the first keypoint. Once you click its pin, you will be able to view its name and description.' },
    { image: 'assets/images/manuals/exemanual2.png', text: 'A keypoint may include a secret. To unlock it, you must be in the vicinity of the keypoint. This secret is usually special information about the location you are visiting. ' },
    { image: 'assets/images/manuals/exemanual3.png', text: 'By clicking on any point on the map, a pin that marks your location will be placed on it. This pin has a slightly different appearance due to the right circle on its bottom. You may click wherever you wish in order to mark your current location.  ' },
    { image: 'assets/images/manuals/exemanual4.png', text: 'Immediately upon placing your pin, a route will be drawn that connects your location to the keypoint. You can see the directions leading you to the keypoint in the right upper corner. If you forget the meaning of any of the marks on the map, refer to the legend on the left side.' },
    { image: 'assets/images/manuals/exemanual5.png', text: 'Once you are close to the keypoint, its secret will be revealed (if it exists) and its pin will be automatically swapped with the next keypoint, and the route from your location to it drawn. Reach all keypoints to finish the tour. This will be done through a button "Finish tour" on the bottom that will show up once all keypoints are reached.' },
    { image: 'assets/images/manuals/exemanual6.png', text: 'You may also abandon the tour at any time before it expires, though be careful - once abandoned, the tour cannot be continued again. If you merely leave the page during the tour, its status will be considered active and you may continue it through My tours page until it expires - 7 days after the moment it was started. ' }
  ];

  openTourExeManual(): void {
    (document.activeElement as HTMLElement | null)?.blur();
    this.tourDisplayService.getManualStatus('tourexemanual').subscribe(res => {
      const seen = res.seen;
      this.dialog.open(TourManualModalComponent, {
        data: { slides: this.tourExecutionSlides },
        width: '80%',
        maxWidth: '900px' });
      if (!seen) { this.tourDisplayService.markManualAsSeen('tourexemanual').subscribe(); }
    });
  }

  onChatToggled(isOpen: boolean): void {
    this.isChatOpen = isOpen;
  }
  

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000;
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
  
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
  
  private filterNearbyItems(monuments: Monument[], userLocation: { latitude: number; longitude: number }, radiusMeters: number): Monument[] {
    return monuments.filter(monument => {
      const distance = this.calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        monument.location.latitude,
        monument.location.longitude
      );
      return distance <= radiusMeters;
    });
  }
  
  private filterNearbyFacilities(facilities: Facility[], userLocation: { latitude: number; longitude: number }, radiusMeters: number): Facility[] {
    return facilities.filter(facility => {
      const distance = this.calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        facility.latitude,
        facility.longitude
      );
      return distance <= radiusMeters;
    });
  }
}
