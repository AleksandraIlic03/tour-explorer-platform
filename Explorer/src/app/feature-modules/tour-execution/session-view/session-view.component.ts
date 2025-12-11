import { Component, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TouristEquipmentService } from '../tour-execution.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { CheckProximityResult } from '../model/check-proximity.model';
import { KeypointInfo } from '../model/keypoint-info.model';
import { ConfirmService, ConfirmOptions } from '../../../shared/toasts/confirm.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';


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
    private router: Router,
    private confirmService: ConfirmService,
    private toastService: ToastService
  ) { }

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
          this.toastService.info('Secred for this keypoint is unlocked!');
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
          this.toastService.info('You have reached the last keypoint! You may now finish the tour.');
        }
      }
    });
  }

  async completeSession() {
    if (!this.executionId) return;

    const options: ConfirmOptions = {
      title: 'Finish Tour',
      message: 'Are you sure you want to finish this tour?',
      confirmText: 'Finish',
      cancelText: 'Cancel'
    };

    const confirmed = await this.confirmService.confirm(options);

    if (confirmed) {
      this.tourService.complete(this.executionId!)
        .subscribe(() => {
          this.toastService.success('Tour completed successfully!');
          this.showReviewPrompt = true;
        });
    };
  }



  async abandonSession() {
    if (!this.executionId) return;

    const options: ConfirmOptions = {
      title: 'Abandon Tour',
      message: 'Are you sure you want to abandon this tour?',
      confirmText: 'Yes',
      cancelText: 'No'
    };

    const confirmed = await this.confirmService.confirm(options);
    if (confirmed) {
      this.tourService.abandon(this.executionId!)
        .subscribe(() => {
          this.toastService.success('Tour abandoned.');
          this.router.navigate(['/home']);
        });
    }
  }



  goToReview() {
    // TODO: navigacija ka stranici za recenzije

    this.router.navigate(['/home']); // ovo je za sad, menjace se
  }

  cancelReview() {
    this.showReviewPrompt = false;
    this.router.navigate(['/home']);
  }
}
