import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Facility } from '../../models/facility.model';
import { FacilityType } from '../../models/facility-type.enum';
import { AdministrationService } from '../../services/administration.service';
import { MapService } from 'src/app/shared/map/map.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-facility-form',
  templateUrl: './facility-form.component.html',
  styleUrls: ['./facility-form.component.css']
})
export class FacilityFormComponent implements OnInit {

  @ViewChild(MapComponent) mapComponent?: MapComponent;
  
  facility?: Facility;
  shouldEdit: boolean = false;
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
    private mapService: MapService,
    private router: Router,
    private route: ActivatedRoute,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.shouldEdit = true;
      this.loadFacility(parseInt(id));
    }

    this.facilityForm.get('latitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
    
    this.facilityForm.get('longitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
  }

  loadFacility(id: number): void {
    this.service.getFacilities().subscribe({
      next: (result) => {
        const facility = result.results.find(f => f.id === id);
        if (facility) {
          this.facility = facility;
          this.facilityForm.patchValue({
            name: facility.name,
            latitude: facility.latitude,
            longitude: facility.longitude,
            type: facility.type
          });
        } else {
          this.toastService.error('Facility not found');
          this.router.navigate(['/facilities']);
        }
      },
      error: () => {
        this.toastService.error('Failed to load facility');
        this.router.navigate(['/facilities']);
      }
    });
  }

  addFacility(): void {
    if (this.facilityForm.invalid) {
      this.facilityForm.markAllAsTouched();
      this.toastService.warning('Please fill in all required fields correctly');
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
        this.router.navigate(['/facilities']);
        this.toastService.success('Facility created successfully');
      },
      error: () => {
        this.toastService.error('Failed to create facility');
      }
    });
  }

  updateFacility(): void {
    if (!this.facility || this.facilityForm.invalid) {
      this.toastService.warning('Please fill in all required fields correctly');
      return;
    }

    const facility: Facility = {
      id: this.facility.id,
      name: this.facilityForm.value.name || "",
      latitude: this.facilityForm.value.latitude!,
      longitude: this.facilityForm.value.longitude!,
      type: this.facilityForm.value.type!
    };

    this.service.updateFacility(facility).subscribe({
      next: () => {
        this.router.navigate(['/facilities']);
        this.toastService.success('Facility updated successfully');
      },
      error: () => {
        this.toastService.error('Failed to update facility');
      }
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
