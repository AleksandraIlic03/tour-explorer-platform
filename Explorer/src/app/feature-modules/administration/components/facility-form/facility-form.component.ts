import { Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Facility } from '../../models/facility.model';
import { FacilityType } from '../../models/facility-type.enum';
import { AdministrationService } from '../../services/administration.service';
import { MapService } from 'src/app/shared/map/map.service';
import { MapComponent } from 'src/app/shared/map/map.component';

@Component({
  selector: 'xp-facility-form',
  templateUrl: './facility-form.component.html',
  styleUrls: ['./facility-form.component.css']
})
export class FacilityFormComponent implements OnChanges, OnInit {

  @Output() facilityUpdated = new EventEmitter<null>();
  @Input() facility: Facility | null = null;
  @Input() shouldEdit: boolean = false;
  @ViewChild(MapComponent) mapComponent?: MapComponent;
  
  addressSearch: string = '';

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

  constructor(
    private service: AdministrationService,
    private mapService: MapService
  ) {}

  ngOnInit(): void {
    this.facilityForm.get('latitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
    
    this.facilityForm.get('longitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
  }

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

  onLocationSelected(location: {latitude: number, longitude: number}): void {
    this.facilityForm.patchValue({
      latitude: location.latitude,
      longitude: location.longitude
    });
  }

  searchAddressAndSetLocation(): void {
    if (!this.addressSearch || this.addressSearch.trim() === '') {
      return;
    }

    this.mapService.search(this.addressSearch).subscribe({
      next: (results) => {
        if (results && results.length > 0) {
          const location = {
            latitude: parseFloat(results[0].lat),
            longitude: parseFloat(results[0].lon)
          };
          
          this.facilityForm.patchValue({
            latitude: location.latitude,
            longitude: location.longitude
          });
          
          if (this.mapComponent) {
            this.mapComponent.updateMarkerPosition(location);
          }
        }
      }
    });
  }

  onManualCoordinateChange(): void {
    const lat = this.facilityForm.get('latitude')?.value;
    const lng = this.facilityForm.get('longitude')?.value;
    
    if (lat !== null && lat !== undefined && lng !== null && lng !== undefined && this.mapComponent) {
      this.mapComponent.updateMarkerPosition({
        latitude: lat,
        longitude: lng
      });
    }
  }
}
