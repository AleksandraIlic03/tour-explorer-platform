import { Component, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TouristEquipmentService } from '../tour-execution.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { CheckProximityResult } from '../model/check-proximity.model';
import { KeypointInfo } from '../model/keypoint-info.model';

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


  constructor(
    private route: ActivatedRoute,
    private tourService: TouristEquipmentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.tourId = Number(params.get('tourId')); 
      if (this.tourId) {
        this.startSession();
      }
    });
  }

  ngAfterViewInit(): void {
    this.route.paramMap.subscribe(params => {
      this.tourId = Number(params.get('id'));
    });
  }

  startSession() {
    this.tourService.start(this.tourId).subscribe(result => {
      this.executionId = result.executionId;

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

    this.tourService.checkProximity(this.executionId, location).subscribe((res: CheckProximityResult) => {

      if (this.nextKeypoint) {
        this.mapComponent.updateRoute(location, this.nextKeypoint);
      }

      if (res.isNearKeyPoint) {

        if (res.completedKeyPointId) {
          console.log("Completed keypoint:", res.completedKeyPointId);
        }

        if (res.unlockedSecret && res.secretText) {
          alert("Secret for this keypoint unlocked.");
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
          this.tourService.complete(this.executionId!).subscribe(() => {
            this.showReviewPrompt = true;
          });
        }
      }
    });
  }

  completeSession() {
    if (!this.executionId) return;

    this.tourService.complete(this.executionId)
      .subscribe(() => alert("Tour completed!"));
  }

  abandonSession() {
    if (!this.executionId) return;

    this.tourService.abandon(this.executionId)
      .subscribe(() => alert("Tour abandoned."));
  }

  goToReview() {
    // TODO: navigacija ka stranici za recenzije
  }

  cancelReview() {
    this.showReviewPrompt = false;
    this.router.navigate(['/home']);
  }

}
