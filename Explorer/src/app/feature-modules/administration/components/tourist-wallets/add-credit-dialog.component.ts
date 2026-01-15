import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-add-credit-dialog',
  templateUrl: './add-credit-dialog.component.html',
  styleUrls: ['./add-credit-dialog.component.css']
})
export class AddCreditDialogComponent {
  amountControl = new FormControl('', [Validators.required, Validators.min(0.01)]);

  constructor(
    public dialogRef: MatDialogRef<AddCreditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { fullName: string }
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.amountControl.valid) {
      this.dialogRef.close(this.amountControl.value);
    }
  }
}
