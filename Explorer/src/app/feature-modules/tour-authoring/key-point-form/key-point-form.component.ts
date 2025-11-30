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

  selectedImage: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;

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
      // Show existing image preview if available
      if (this.keyPoint.image) {
        this.imagePreview = 'data:image/jpeg;base64,' + this.keyPoint.image;
      } else {
        this.imagePreview = null;
      }
      this.selectedImage = null;
    } else if (changes['keyPoint'] && !this.keyPoint) {
      this.keyPointForm.reset();
      this.selectedImage = null;
      this.imagePreview = null;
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

  onSubmit(): void {
    if (this.keyPointForm.valid) {
      const formValue = this.keyPointForm.value;
      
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
            secret: formValue.secret || null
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
          secret: formValue.secret || null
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


}
