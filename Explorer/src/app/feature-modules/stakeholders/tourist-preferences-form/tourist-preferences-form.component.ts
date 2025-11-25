import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TouristPreferences } from '../tourist-preferences/tourist-preferences.service';

@Component({
  selector: 'xp-tourist-preferences-form',
  templateUrl: './tourist-preferences-form.component.html',
  styleUrls: ['./tourist-preferences-form.component.css']
})
export class TouristPreferencesFormComponent implements OnInit {
  @Input() preferences: TouristPreferences | null = null;
  @Input() mode: 'edit' | 'create' = 'create';
  @Output() submitPreferences = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;
  transportationTypes = ['Walking', 'Bicycle', 'Car', 'Boat'];
  difficultyOptions = [
    { value: 0, label: 'Easy' },
    { value: 1, label: 'Medium' },
    { value: 2, label: 'Hard' }
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      preferredDifficulty: [
        (this.preferences && this.preferences.preferredDifficulty)
          ? (this.difficultyOptions.findIndex(opt => opt.label === this.preferences!.preferredDifficulty as string) !== -1
              ? this.difficultyOptions.findIndex(opt => opt.label === this.preferences!.preferredDifficulty as string)
              : 0)
          : 0,
        Validators.required
      ],
      transportationRatings: this.fb.group({
        Walking: [this.preferences?.transportationRatings['Walking'] ?? 0, [Validators.required, Validators.min(0), Validators.max(3)]],
        Bicycle: [this.preferences?.transportationRatings['Bicycle'] ?? 0, [Validators.required, Validators.min(0), Validators.max(3)]],
        Car: [this.preferences?.transportationRatings['Car'] ?? 0, [Validators.required, Validators.min(0), Validators.max(3)]],
        Boat: [this.preferences?.transportationRatings['Boat'] ?? 0, [Validators.required, Validators.min(0), Validators.max(3)]],
      }),
      preferredTags: [this.preferences?.preferredTags.join(', ') ?? '', Validators.required]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    const formValue = this.form.value;
    const result = {
      UserId: this.preferences?.userId ?? 0,
      PreferredDifficulty: Number(formValue.preferredDifficulty),
      TransportationRatings: {
        Walking: formValue.transportationRatings.Walking,
        Bicycle: formValue.transportationRatings.Bicycle,
        Car: formValue.transportationRatings.Car,
        Boat: formValue.transportationRatings.Boat
      },
      PreferredTags: formValue.preferredTags.split(',').map((t: string) => t.trim()).filter((t: string) => t)
    };
    this.submitPreferences.emit(result);
  }

  onCancel() {
    this.cancel.emit();
  }
}
