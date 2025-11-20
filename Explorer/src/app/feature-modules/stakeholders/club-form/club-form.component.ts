import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClubService } from '../club.service';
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
  existingImagesBase64: string[] = [];
  editMode = false;

  constructor(
  private fb: FormBuilder,
  private clubService: ClubService,
    public router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      images: [null]
    });
  }

  ngOnInit(): void {
    // If a parent provided a club via @Input, use it and populate the form.
    if (this.club) {
      this.editMode = true;
      this.editingId = this.club.id ?? null;
      this.form.patchValue({ name: this.club.name, description: this.club.description });
      this.existingImagesBase64 = Array.isArray(this.club.images) ? this.club.images.slice() : [];
      this.previewUrls = this.existingImagesBase64.map(x => (x && x.startsWith('data:')) ? x : ('data:image/png;base64,' + x));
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

  private loadForEdit(id: number): void {
    this.editMode = true;
    this.editingId = id;
    this.clubService.getClub(id).subscribe({
      next: (dto) => {
        this.form.patchValue({ name: dto.name, description: dto.description });
        this.existingImagesBase64 = Array.isArray(dto.images) ? dto.images.slice() : [];
        this.previewUrls = this.existingImagesBase64.map(x => (x && x.startsWith('data:')) ? x : ('data:image/png;base64,' + x));
        this.previewUrlsSelected = [];
      },
      error: (err) => {
        console.error('Error loading club for edit', err);
        this.error = 'Ne mogu učitati podatke kluba za uređivanje.';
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
    if (index < 0 || index >= this.existingImagesBase64.length) return;
    this.existingImagesBase64.splice(index, 1);
    this.previewUrls.splice(index, 1);
  }

  removeSelectedImage(index: number): void {
    if (index < 0 || index >= this.selectedFiles.length) return;
    this.selectedFiles.splice(index, 1);
    this.previewUrlsSelected.splice(index, 1);
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const idx = result.indexOf('base64,');
        if (idx >= 0) {
          resolve(result.substring(idx + 7));
        } else {
          resolve(result);
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.error = null;
    try {
  const selectedBase64 = this.selectedFiles.length ? await Promise.all(this.selectedFiles.map(f => this.fileToBase64(f))) : [];
  const imagesBase64 = this.existingImagesBase64.concat(selectedBase64);
      const payload = {
        name: this.form.value.name,
        description: this.form.value.description || null,
        images: imagesBase64
      };

      let result: any = null;
      if (this.editMode && this.editingId) {
        result = await this.clubService.updateClub(this.editingId, payload).toPromise();
      } else {
        result = await this.clubService.createClub(payload).toPromise();
      }

      // If a parent component listens to saved, emit the result and don't navigate here.
      if (this.saved.observers && this.saved.observers.length) {
        this.saved.emit(result ?? payload);
      } else {
        await this.router.navigate(['/clubs']);
      }
    } catch (err: any) {
      console.error('Error creating/updating club', err);
      this.error = err?.message || 'Greška pri spremanju kluba';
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
