import { Component, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TouristEquipmentService } from '../tour-execution.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { CheckProximityResult } from '../model/check-proximity.model';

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

  constructor(
    private route: ActivatedRoute,
    private tourService: TouristEquipmentService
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

      this.nextKeypointLocation = kp?.location ?? undefined;

      if (this.nextKeypointLocation) {
        this.mapComponent.showNextKeypoint(this.nextKeypointLocation);
      }
    });
  }


  onUserMoved(location: { latitude: number; longitude: number }): void {
    if (!this.executionId) return;

    this.tourService.checkProximity(this.executionId, location).subscribe((res: CheckProximityResult) => {

      if (this.nextKeypointLocation) {
        this.mapComponent.drawLineBetween(location, this.nextKeypointLocation);
      }

      if (res.isNearKeyPoint) {

        if (res.completedKeyPointId) {
          console.log("Completed keypoint:", res.completedKeyPointId);
        }

        if (res.unlockedSecret && res.secretText) {
          alert("Secret unlocked: " + res.secretText);
        }

        if (res.nextKeyPoint) {
          this.nextKeypointLocation = {
            latitude: res.nextKeyPoint.location.latitude,
            longitude: res.nextKeyPoint.location.longitude
          };

          this.mapComponent.showNextKeypoint(this.nextKeypointLocation);
        }

        if (!res.nextKeyPoint) {
          alert("You reached all keypoints!");
          this.nextKeypointLocation = undefined;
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

}
