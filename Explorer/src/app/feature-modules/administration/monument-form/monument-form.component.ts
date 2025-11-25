import { Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Monument } from '../model/monument.model';
import { AdministrationService } from '../administration.service';

@Component({
  selector: 'xp-monument-form',
  templateUrl: './monument-form.component.html',
  styleUrls: ['./monument-form.component.css']
})
export class MonumentFormComponent implements OnChanges {

  @Output() monumentUpdated = new EventEmitter<null>();
  @Input() monument: Monument;
  @Input() shouldEdit: boolean = false;

  constructor(private service: AdministrationService) {
  }

  ngOnChanges(): void {
    this.monumentForm.reset();
    if(this.shouldEdit) {
      this.monumentForm.patchValue(this.monument);
    }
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
}