import { Component, Inject, Output } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-tour-manual-modal',
  templateUrl: './tour-manual-modal.component.html',
  styleUrls: ['./tour-manual-modal.component.css']
})
export class TourManualModalComponent {
  slides: { image: string, text: string }[];
  currentIndex = 0;
  @Output() modalClosed = new EventEmitter<void>();

  constructor(@Inject(MAT_DIALOG_DATA) public data: { slides: { image: string, text: string }[] }) {
    this.slides = data.slides;
  }

  next(): void {
    if (this.currentIndex < this.slides.length - 1) this.currentIndex++;
  }

  prev(): void {
    if (this.currentIndex > 0) this.currentIndex--;
  }

  goTo(index: number): void {
    this.currentIndex = index;
  }

}
