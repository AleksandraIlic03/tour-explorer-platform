import { Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Monument } from '../../models/monument.model';
import { AdministrationService } from '../../services/administration.service';
import { MapService } from 'src/app/shared/map/map.service';
import { MapComponent } from 'src/app/shared/map/map.component';

@Component({
  selector: 'xp-monument-form',
  templateUrl: './monument-form.component.html',
  styleUrls: ['./monument-form.component.css']
})
export class MonumentFormComponent implements OnChanges, OnInit {

  @Output() monumentUpdated = new EventEmitter<null>();
  @Input() monument: Monument;
  @Input() shouldEdit: boolean = false;
  @ViewChild(MapComponent) mapComponent?: MapComponent;
  
  addressSearch: string = '';

  constructor(
    private service: AdministrationService,
    private mapService: MapService
  ) {}

  ngOnChanges(): void {
    this.monumentForm.reset();
    if(this.shouldEdit) {
      this.monumentForm.patchValue(this.monument);
    }
  }

  ngOnInit(): void {
    this.monumentForm.get('location.latitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
    
    this.monumentForm.get('location.longitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
  }

   monumentForm = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    year: new FormControl<number | null>(null, [Validators.required, Validators.min(1000)]),
    status: new FormControl<'Active' | 'Inactive' | null>('Active', Validators.required), 
    location: new FormGroup({
        latitude: new FormControl<number | null>(null, [Validators.required]),
        longitude: new FormControl<number | null>(null, [Validators.required]),
    }),
});

  addMonument(): void {
    if (!this.monumentForm.valid) {
        
        return; 
    }
    
    const formValue = this.monumentForm.value;

    const monument: Monument = {
        name: formValue.name!, 
        description: formValue.description!, 
        year: formValue.year as number, 
        status: formValue.status as 'Active' | 'Inactive', 
        location: {
            latitude: formValue.location!.latitude!,
            longitude: formValue.location!.longitude!
        }
    };

    this.service.addMonument(monument).subscribe({
        next: () => this.monumentUpdated.emit()
    });
    }

    updateMonument(): void {
      const formValue = this.monumentForm.value;

    // 2. Kreiranje Monument objekta sa operatorima za rešavanje tipova
    const monument: Monument = {
        id: this.monument.id, 
        name: formValue.name!, 
        description: formValue.description!, 
         year: formValue.year as number, 
        status: formValue.status as 'Active' | 'Inactive',
        location: {
            latitude: formValue.location!.latitude as number,
            longitude: formValue.location!.longitude as number
        }
    };

    this.service.updateMonument(monument).subscribe({
        next: () => this.monumentUpdated.emit()
    });
      }

  onLocationSelected(location: {latitude: number, longitude: number}): void {
    this.monumentForm.patchValue({
      location: {
        latitude: location.latitude,
        longitude: location.longitude
      }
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
          
          // Postavi vrednosti u formu
          this.monumentForm.patchValue({
            location: location
          });
          
          // Ažuriraj marker na mapi kroz komponentu
          if (this.mapComponent) {
            this.mapComponent.updateMarkerPosition(location);
          }
        }
      }
    });
  }

  onManualCoordinateChange(): void {
    const lat = this.monumentForm.get('location.latitude')?.value;
    const lng = this.monumentForm.get('location.longitude')?.value;
    
    if (lat !== null && lat !== undefined && lng !== null && lng !== undefined && this.mapComponent) {
      this.mapComponent.updateMarkerPosition({
        latitude: lat,
        longitude: lng
      });
    }
  }
}