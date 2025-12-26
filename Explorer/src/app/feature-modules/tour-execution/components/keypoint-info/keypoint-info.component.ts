import { Component, Input, Output, EventEmitter } from '@angular/core';
import { KeypointInfo } from '../../models/keypoint-info.model';

@Component({
  selector: 'app-keypoint-info',
  templateUrl: './keypoint-info.component.html',
  styleUrls: ['./keypoint-info.component.css']
})
export class KeypointInfoComponent {
  @Input() keypoint?: KeypointInfo;
  @Output() closed = new EventEmitter<void>();

  close() {
    this.closed.emit();
  }
}
