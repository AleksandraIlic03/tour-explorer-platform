import { Component, Input, Output, EventEmitter } from '@angular/core';
import { KeypointInfo } from '../../models/keypoint-info.model';
import { TourExecutionService } from '../../services/tour-execution.service';

@Component({
  selector: 'app-keypoint-info',
  templateUrl: './keypoint-info.component.html',
  styleUrls: ['./keypoint-info.component.css']
})
export class KeypointInfoComponent {
  private _keypoint?: KeypointInfo;

  @Input() set keypoint(value: KeypointInfo | undefined) {
    this._keypoint = value;
    this.updateImageUrl();
  }
  get keypoint(): KeypointInfo | undefined {
    return this._keypoint;
  }

  @Output() closed = new EventEmitter<void>();
  imageUrl?: string;

  constructor(private tourExecutionService: TourExecutionService) {}

  private updateImageUrl(): void {
    if (this._keypoint?.imagePath) {
      this.imageUrl = this.tourExecutionService.getFullKeypointImageUrl(this._keypoint.imagePath);
    } else {
      this.imageUrl = undefined;
    }
  }

  close(): void {
    this.closed.emit();
  }
}
