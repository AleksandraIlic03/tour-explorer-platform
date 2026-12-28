import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Bundle } from '../bundle.model';
import { User } from 'src/app/infrastructure/auth/model/user.model'

@Component({
  selector: 'xp-bundle-card',
  templateUrl: './bundle-card.component.html',
  styleUrls: ['./bundle-card.component.css']
})
export class BundleCardComponent {
  @Input() bundle!: Bundle;
  @Input() user: User | undefined;

  @Output() delete = new EventEmitter<number>();
  @Output() edit = new EventEmitter<Bundle>();
  @Output() publish = new EventEmitter<number>();
  @Output() archive = new EventEmitter<number>();
  @Output() addToCartClick = new EventEmitter<Bundle>();
  
  onEdit(event: Event) {
    event.stopPropagation();
    this.edit.emit(this.bundle);
  }

  onDelete(event: Event) {
    event.stopPropagation();
    this.delete.emit(this.bundle.id);
  }

  onPublish(event: Event) {
    event.stopPropagation();
    this.publish.emit(this.bundle.id);
  }
  
  onArchive(event: Event) {
    event.stopPropagation();
    this.archive.emit(this.bundle.id);
  }
}