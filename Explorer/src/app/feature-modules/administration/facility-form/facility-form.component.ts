import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Facility } from '../model/facility.model';
import { FacilityType } from '../model/facility-type.enum';
import { AdministrationService } from '../administration.service';

@Component({
  selector: 'xp-facility-form',
  templateUrl: './facility-form.component.html',
  styleUrls: ['./facility-form.component.css']
})
export class FacilityFormComponent implements OnChanges {

  @Output() facilityUpdated = new EventEmitter<null>();
  @Input() facility: Facility | null = null;
  @Input() shouldEdit: boolean = false;

  facilityTypes = [
    { value: FacilityType.wc, label: "WC" },
    { value: FacilityType.restaurant, label: "Restaurant" },
    { value: FacilityType.parking, label: "Parking" },
    { value: FacilityType.other, label: "Other" }
  ];

  facilityForm = new FormGroup({
    name: new FormControl<string>('', [Validators.required]),
    latitude: new FormControl<number | null>(null, [Validators.required, Validators.min(-90), Validators.max(90)]),
    longitude: new FormControl<number | null>(null, [Validators.required, Validators.min(-180), Validators.max(180)]),
    type: new FormControl<FacilityType | null>(null, [Validators.required])
  });

  constructor(private service: AdministrationService) {}

  ngOnChanges(): void {
    if (this.shouldEdit && this.facility) {
      this.facilityForm.patchValue({
        name: this.facility.name,
        latitude: this.facility.latitude,
        longitude: this.facility.longitude,
        type: this.facility.type
      });
    } else {
      this.resetForm();
    }
  }

  addFacility(): void {
    if (this.facilityForm.invalid) {
      this.facilityForm.markAllAsTouched();
      return;
    }

    const facility: Facility = {
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude!,
      longitude: this.facilityForm.value.longitude!,
      type: this.facilityForm.value.type!
    };

    this.service.addFacility(facility).subscribe({
      next: () => {
        this.facilityUpdated.emit();
        this.resetForm();
      }
    });
  }

  updateFacility(): void {
    if (!this.facility || this.facilityForm.invalid) return;

    const facility: Facility = {
      id: this.facility.id,
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude!,
      longitude: this.facilityForm.value.longitude!,
      type: this.facilityForm.value.type!
    };

    this.service.updateFacility(facility).subscribe({
      next: () => {
        this.facilityUpdated.emit();
        this.resetForm();
      }
    });
  }

  private resetForm(): void {
    this.facilityForm.reset({
      name: '',
      latitude: null,
      longitude: null,
      type: null
    });
  }
}
