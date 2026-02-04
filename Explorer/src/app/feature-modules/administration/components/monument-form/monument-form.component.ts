import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Monument } from '../../models/monument.model';
import { AdministrationService } from '../../services/administration.service';
import { MapService } from 'src/app/shared/map/map.service';
import { MapComponent } from 'src/app/shared/map/map.component';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-monument-form',
  templateUrl: './monument-form.component.html',
  styleUrls: ['./monument-form.component.css']
})
export class MonumentFormComponent implements OnInit {

  @ViewChild(MapComponent) mapComponent?: MapComponent;
  
  monument?: Monument;
  shouldEdit: boolean = false;
  addressSearch: string = '';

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
      this.loadMonument(parseInt(id));
    }

    this.monumentForm.get('location.latitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
    
    this.monumentForm.get('location.longitude')?.valueChanges.subscribe(() => {
      this.onManualCoordinateChange();
    });
  }

  loadMonument(id: number): void {
    this.service.getMonument().subscribe({
      next: (result) => {
        const monument = result.results.find(m => m.id === id);
        if (monument) {
          this.monument = monument;
          this.monumentForm.patchValue(monument);
        } else {
          this.toastService.error('Monument not found');
          this.router.navigate(['/monument']);
        }
      },
      error: () => {
        this.toastService.error('Failed to load monument');
        this.router.navigate(['/monument']);
      }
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
        this.toastService.warning('Please fill in all required fields');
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
        next: () => {
          this.router.navigate(['/monument']);
          this.toastService.success('Monument created successfully');
        },
        error: () => {
          this.toastService.error('Failed to create monument');
        }
    });
    }

    updateMonument(): void {
      if (!this.monumentForm.valid) {
        this.toastService.warning('Please fill in all required fields');
        return;
      }

      const formValue = this.monumentForm.value;

    const monument: Monument = {
        id: this.monument!.id, 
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
        next: () => {
          this.router.navigate(['/monument']);
          this.toastService.success('Monument updated successfully');
        },
        error: () => {
          this.toastService.error('Failed to update monument');
        }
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