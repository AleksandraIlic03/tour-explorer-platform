import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { KeyPoint } from '../../models/key-point.model';

@Component({
  selector: 'xp-key-point-list',
  templateUrl: './key-point-list.component.html',
  styleUrls: ['./key-point-list.component.css']
})
export class KeyPointListComponent {
  @Input() keyPoints: KeyPoint[] = [];
  @Input() canEdit: boolean = true;
  @Output() editKeyPoint = new EventEmitter<KeyPoint>();
  @Output() deleteKeyPoint = new EventEmitter<number>();
  @Output() reorderKeyPoints = new EventEmitter<number[]>();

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

  getImageUrl(image: string): string {
    return 'data:image/jpeg;base64,' + image;
  }
}
