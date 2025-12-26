import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CreateKeyPointDto, KeyPoint } from '../../models/key-point.model';
import { MapComponent } from 'src/app/shared/map/map.component';

@Component({
  selector: 'xp-key-point-form',
  templateUrl: './key-point-form.component.html',
  styleUrls: ['./key-point-form.component.css']
})
export class KeyPointFormComponent implements OnChanges {
  @Input() keyPoint?: KeyPoint;
  @Input() allKeyPoints: KeyPoint[] = [];
  @Output() keyPointSubmitted = new EventEmitter<CreateKeyPointDto>();
  @Output() cancelled = new EventEmitter<void>();
  @ViewChild(MapComponent) mapComponent?: MapComponent;

  selectedImage: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  initialMapLocation?: {latitude: number, longitude: number};
  private isUpdatingFromMap: boolean = false; // Flag to prevent infinite loop

  keyPointForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    latitude: new FormControl<number | null>(null, [Validators.required, Validators.min(-90), Validators.max(90)]),
    longitude: new FormControl<number | null>(null, [Validators.required, Validators.min(-180), Validators.max(180)]),
    secret: new FormControl('')
  });

  constructor() {
    // Listen to latitude/longitude changes and update map marker
    this.keyPointForm.get('latitude')?.valueChanges.subscribe(() => {
      if (!this.isUpdatingFromMap) {
        this.updateMapMarkerFromForm();
      }
    });
    this.keyPointForm.get('longitude')?.valueChanges.subscribe(() => {
      if (!this.isUpdatingFromMap) {
        this.updateMapMarkerFromForm();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['keyPoint']) {
      if (this.keyPoint) {
        this.keyPointForm.patchValue({
          name: this.keyPoint.name,
          description: this.keyPoint.description,
          latitude: this.keyPoint.location.latitude,
          longitude: this.keyPoint.location.longitude,
          secret: this.keyPoint.secret || ''
        });
        this.initialMapLocation = {
          latitude: this.keyPoint.location.latitude,
          longitude: this.keyPoint.location.longitude
        };
        // Show existing image preview if available
        if (this.keyPoint.image) {
          this.imagePreview = 'data:image/jpeg;base64,' + this.keyPoint.image;
        } else {
          this.imagePreview = null;
        }
        this.selectedImage = null;
      } else {
        this.keyPointForm.reset();
        this.selectedImage = null;
        this.imagePreview = null;
        // Center map on first key point or default location
        if (this.allKeyPoints && this.allKeyPoints.length > 0) {
          this.initialMapLocation = {
            latitude: this.allKeyPoints[0].location.latitude,
            longitude: this.allKeyPoints[0].location.longitude
          };
        } else {
          this.initialMapLocation = { latitude: 45.2396, longitude: 19.8227 }; // Novi Sad default
        }
      }
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedImage = input.files[0];
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result || null;
      };
      reader.readAsDataURL(this.selectedImage);
    }
  }

  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
  }

  async onSubmit(): Promise<void> {
    if (this.keyPointForm.valid) {
      const formValue = this.keyPointForm.value;
      
      // Calculate tour length from map, including the new location being added
      let tourLength: number | null = null;
      if (this.mapComponent) {
        try {
          const newLocation = {
            latitude: formValue.latitude!,
            longitude: formValue.longitude!
          };
          tourLength = await this.mapComponent.getTourLength(newLocation);
        } catch (error) {
          console.error('Error calculating tour length:', error);
          tourLength = null;
        }
      }
      
      if (this.selectedImage) {
        // Convert image to base64 string
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64String = (e.target?.result as string).split(',')[1]; // Remove data:image/...;base64, prefix
          
          const keyPointDto: CreateKeyPointDto = {
            name: formValue.name!,
            description: formValue.description!,
            location: {
              latitude: formValue.latitude!,
              longitude: formValue.longitude!
            },
            image: base64String as any,
            secret: formValue.secret || null,
            tourLength: tourLength
          };
          this.keyPointSubmitted.emit(keyPointDto);
          this.keyPointForm.reset();
          this.selectedImage = null;
          this.imagePreview = null;
        };
        reader.readAsDataURL(this.selectedImage);
      } else {
        // No image selected
        const keyPointDto: CreateKeyPointDto = {
          name: formValue.name!,
          description: formValue.description!,
          location: {
            latitude: formValue.latitude!,
            longitude: formValue.longitude!
          },
          image: null,
          secret: formValue.secret || null,
          tourLength: tourLength
        };
        this.keyPointSubmitted.emit(keyPointDto);
        this.keyPointForm.reset();
        this.selectedImage = null;
        this.imagePreview = null;
      }
    }
  }

  onCancel(): void {
    this.keyPointForm.reset();
    this.selectedImage = null;
    this.imagePreview = null;
    this.cancelled.emit();
  }

  onMapLocationSelected(location: {latitude: number, longitude: number}): void {
    this.isUpdatingFromMap = true;
    this.keyPointForm.patchValue({
      latitude: location.latitude,
      longitude: location.longitude
    });
    // Use setTimeout to reset flag after Angular's change detection cycle
    setTimeout(() => {
      this.isUpdatingFromMap = false;
    }, 0);
  }

  updateMapMarkerFromForm(): void {
    const lat = this.keyPointForm.get('latitude')?.value;
    const lng = this.keyPointForm.get('longitude')?.value;
    
    if (lat !== null && lat !== undefined && lng !== null && lng !== undefined && 
        !isNaN(lat) && !isNaN(lng) && 
        lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      this.mapComponent?.updateMarkerPosition({ latitude: lat, longitude: lng });
    }
  }

  getOtherKeyPoints(): KeyPoint[] {
    if (!this.allKeyPoints) return [];
    return this.allKeyPoints.filter(kp => kp.id !== this.keyPoint?.id);
  }
}
