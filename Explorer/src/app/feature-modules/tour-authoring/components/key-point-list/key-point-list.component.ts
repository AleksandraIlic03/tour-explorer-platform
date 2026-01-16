import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { KeyPoint } from '../../models/key-point.model';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { environment } from 'src/env/environment';

@Component({
  selector: 'xp-key-point-list',
  templateUrl: './key-point-list.component.html',
  styleUrls: ['./key-point-list.component.css']
})
export class KeyPointListComponent {
  @Input() keyPoints: KeyPoint[] = [];
  @Input() canEdit: boolean = true;
  @Input() tourId?: number; // Need tourId to build image URL
  @Output() editKeyPoint = new EventEmitter<KeyPoint>();
  @Output() deleteKeyPoint = new EventEmitter<number>();
  @Output() reorderKeyPoints = new EventEmitter<number[]>();

  constructor(private tourAuthoringService: TourAuthoringService) {}

  drop(event: CdkDragDrop<KeyPoint[]>): void {
    if (!this.canEdit) return;
    
    moveItemInArray(this.keyPoints, event.previousIndex, event.currentIndex);
    
    // Emituj novi redosled ID-eva
    const orderedIds = this.keyPoints
      .filter(kp => kp.id !== undefined)
      .map(kp => kp.id!);
    
    this.reorderKeyPoints.emit(orderedIds);
  }

  onEdit(keyPoint: KeyPoint): void {
    this.editKeyPoint.emit(keyPoint);
  }

  onDelete(keyPointId: number | undefined): void {
    if (keyPointId !== undefined) {
      this.deleteKeyPoint.emit(keyPointId);
    }
  }

  getImageUrl(keyPoint: KeyPoint): string {
    const imagePath = keyPoint.imagePath || keyPoint.image;
    
    if (!imagePath) return '';
    
    // If it's a base64 string
    if (imagePath.startsWith('data:')) {
      return imagePath;
    }
    
    // If it's already a full URL
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // New format: "keypoints/{keyPointId}/{fileName}" - user uploaded
    const parts = imagePath.split('/');
    if (parts.length >= 3 && parts[0] === 'keypoints') {
      const keyPointId = parts[1];
      const fileName = parts.slice(2).join('/');
      return `${environment.apiHost}tours/${keyPointId}/keypoints/images/${fileName}`;
    }
    
    // Legacy seed format: "/images/keypoints/uvac.jpg" - static files from Resources
    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    return baseUrl + cleanPath;
  }
}
