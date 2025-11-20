import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClubService } from '../club.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-club-form',
  templateUrl: './club-form.component.html',
  styleUrls: ['./club-form.component.css']
})
export class ClubFormComponent {
  form: FormGroup;
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  submitting = false;
  error: string | null = null;

  constructor(
  private fb: FormBuilder,
  private clubService: ClubService,
  public router: Router
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      images: [null]
    });
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.selectedFiles = Array.from(input.files);
    this.previewUrls = [];
    this.selectedFiles.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.previewUrls.push(reader.result);
        }
      };
      reader.readAsDataURL(f);
    });
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // strip data:*/*;base64, prefix if present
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
      const imagesBase64 = this.selectedFiles.length ? await Promise.all(this.selectedFiles.map(f => this.fileToBase64(f))) : [];
      const payload = {
        name: this.form.value.name,
        description: this.form.value.description || null,
        images: imagesBase64
      };
      await this.clubService.createClub(payload).toPromise();
      await this.router.navigate(['/clubs']);
    } catch (err: any) {
      console.error('Error creating club', err);
      this.error = err?.message || 'Greška pri stvaranju kluba';
    } finally {
      this.submitting = false;
    }
  }
}
