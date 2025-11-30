import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CreateKeyPointDto, KeyPoint } from '../model/key-point.model';

@Component({
  selector: 'xp-key-point-form',
  templateUrl: './key-point-form.component.html',
  styleUrls: ['./key-point-form.component.css']
})
export class KeyPointFormComponent implements OnChanges {
  @Input() keyPoint?: KeyPoint;
  @Output() keyPointSubmitted = new EventEmitter<CreateKeyPointDto>();
  @Output() cancelled = new EventEmitter<void>();

  keyPointForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    latitude: new FormControl<number | null>(null, [Validators.required, Validators.min(-90), Validators.max(90)]),
    longitude: new FormControl<number | null>(null, [Validators.required, Validators.min(-180), Validators.max(180)]),
    secret: new FormControl('')
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['keyPoint'] && this.keyPoint) {
      this.keyPointForm.patchValue({
        name: this.keyPoint.name,
        description: this.keyPoint.description,
        latitude: this.keyPoint.location.latitude,
        longitude: this.keyPoint.location.longitude,
        secret: this.keyPoint.secret || ''
      });
    } else if (changes['keyPoint'] && !this.keyPoint) {
      this.keyPointForm.reset();
    }
  }

  onSubmit(): void {
    if (this.keyPointForm.valid) {
      const formValue = this.keyPointForm.value;
      const keyPointDto: CreateKeyPointDto = {
        name: formValue.name!,
        description: formValue.description!,
        location: {
          latitude: formValue.latitude!,
          longitude: formValue.longitude!
        },
        secret: formValue.secret || null
      };
      this.keyPointSubmitted.emit(keyPointDto);
      this.keyPointForm.reset();
    }
  }

  onCancel(): void {
    this.keyPointForm.reset();
    this.cancelled.emit();
  }
}
