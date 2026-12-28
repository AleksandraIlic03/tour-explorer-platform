import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { ClubService } from '../../services/club.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-club-form',
  templateUrl: './club-form.component.html',
  styleUrls: ['./club-form.component.css']
})
export class ClubFormComponent implements OnInit {
  @Input() club?: any | null;
  @Output() saved = new EventEmitter<any>();
  @Output() canceled = new EventEmitter<void>();
  form: FormGroup;
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  previewUrlsSelected: string[] = [];
  submitting = false;
  error: string | null = null;
  editingId?: number | null = null;
  existingImages: string[] = []; 
  editMode = false;

  constructor(
    private fb: FormBuilder,
    private clubService: ClubService,
    public router: Router,
    private route: ActivatedRoute,
    private location: Location
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      images: [null]
    });
  }

  ngOnInit(): void {
    if (this.club) {
      this.editMode = true;
      this.editingId = this.club.id ?? null;
      this.form.patchValue({ name: this.club.name, description: this.club.description });
      this.existingImages = Array.isArray(this.club.images) ? this.club.images.slice() : [];
      this.previewUrls = this.existingImages.map(url => this.clubService.getFullImageUrl(url));
      this.previewUrlsSelected = [];
    } else {
      this.route.paramMap.subscribe(params => {
        const idStr = params.get('id');
        if (idStr) {
          const id = Number(idStr);
          if (!isNaN(id)) {
            this.loadForEdit(id);
          }
        }
      });
    }
  }

  goBack(): void {
    this.location.back();
  }

  private loadForEdit(id: number): void {
    this.editMode = true;
    this.editingId = id;
    this.clubService.getClub(id).subscribe({
      next: (dto) => {
        this.form.patchValue({ name: dto.name, description: dto.description });
        this.existingImages = Array.isArray(dto.images) ? dto.images.slice() : [];
        this.previewUrls = this.existingImages.map(url => this.clubService.getFullImageUrl(url));
        this.previewUrlsSelected = [];
      },
      error: (err) => {
        this.error = 'Cannot load club data for editing.';
      }
    });
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const newFiles = Array.from(input.files);
    this.selectedFiles = this.selectedFiles.concat(newFiles);
    newFiles.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.previewUrlsSelected.push(reader.result as string);
        }
      };
      reader.readAsDataURL(f);
    });
  }

  removeExistingImage(index: number): void {
    if (index < 0 || index >= this.existingImages.length) return;
    
    const imagePath = this.existingImages[index];
    
    if (this.editMode && this.editingId && imagePath) {
      this.clubService.removeImage(this.editingId, imagePath).subscribe({
        next: () => {
            this.existingImages.splice(index, 1);
            this.previewUrls.splice(index, 1);
        },
        error: (err) => {
          this.error = 'Failed to remove image';
        }
      });
    } else {
      this.existingImages.splice(index, 1);
      this.previewUrls.splice(index, 1);
    }
  }

  removeSelectedImage(index: number): void {
    if (index < 0 || index >= this.selectedFiles.length) return;
    this.selectedFiles.splice(index, 1);
    this.previewUrlsSelected.splice(index, 1);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.error = null;
    try {
      const formData = new FormData();
      formData.append('Name', this.form.value.name);
      formData.append('Description', this.form.value.description || '');
      
      this.selectedFiles.forEach((file) => {
        formData.append('Images', file, file.name);
      });

      let result: any = null;
      if (this.editMode && this.editingId) {
        result = await this.clubService.updateClub(this.editingId, formData).toPromise();
      } else {
        result = await this.clubService.createClub(formData).toPromise();
      }

      if (this.saved.observers && this.saved.observers.length) {
        this.saved.emit(result);
      } else {
        await this.router.navigate(['/clubs']);
      }
    } catch (err: any) {
      this.error = err?.message || 'Error saving club';
    } finally {
      this.submitting = false;
    }
  }

  onCancel(): void {
    if (this.canceled.observers && this.canceled.observers.length) {
      this.canceled.emit();
      return;
    }
    this.router.navigate(['/clubs']);
  }
}
