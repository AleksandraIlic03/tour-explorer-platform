import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'xp-spin-wheel-modal',
  templateUrl: './spin-wheel-modal.component.html',
  styleUrls: ['./spin-wheel-modal.component.css']
})
export class SpinWheelModalComponent {
  constructor(public dialogRef: MatDialogRef<SpinWheelModalComponent>) {}

  closeModal(): void {
    this.dialogRef.close();
  }
}
