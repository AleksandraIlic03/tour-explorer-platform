import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Diary } from '../../models/diary.model';
import { DiaryService } from '../../services/diary.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-diary-form',
  templateUrl: './diary-form.component.html',
  styleUrls: ['./diary-form.component.css']
})
export class DiaryFormComponent implements OnChanges {

  @Input() diary: Diary | undefined;
  @Input() shouldEdit: boolean = false;
  @Output() diaryUpdated = new EventEmitter<Diary>();
  @Output() cancelled = new EventEmitter<void>();

  diaryForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    status: new FormControl(0, [Validators.required]),
    city: new FormControl(''),
    country: new FormControl('', [Validators.required]),
    content: new FormControl('', [Validators.maxLength(3000)]),
  });

  isSubmitting = false;
  errorMessage = '';

  constructor(
    private diaryService: DiaryService,
    private authService: AuthService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['diary'] || changes['shouldEdit']) {
      this.diaryForm.reset();
      if (this.shouldEdit && this.diary) {
        this.diaryForm.patchValue({
          name: this.diary.name,
          status: this.diary.status,
          city: this.diary.city || '',
          country: this.diary.country || '',
          content: this.diary.content || ''
        });
      }
    }
  }

  onSubmit(): void {
    if (this.diaryForm.invalid) {
      this.diaryForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const user = this.authService.user$.getValue();
    const diary: Diary = {
      name: this.diaryForm.value.name || '',
      status: this.diaryForm.value.status !== null && this.diaryForm.value.status !== undefined ? +this.diaryForm.value.status : 0,
      city: this.diaryForm.value.city && this.diaryForm.value.city.trim() !== '' ? this.diaryForm.value.city.trim() : undefined,
      country: this.diaryForm.value.country && this.diaryForm.value.country.trim() !== '' ? this.diaryForm.value.country.trim() : undefined,
      content: this.diaryForm.value.content && this.diaryForm.value.content.trim() !== '' ? this.diaryForm.value.content.trim() : undefined,
      touristId: user.id
    };

    if (this.shouldEdit && this.diary?.id) {
      diary.id = this.diary.id;
      if (this.diary.createdAt) {
        diary.createdAt = this.diary.createdAt;
      }
      this.diaryService.updateDiary(this.diary.id, diary).subscribe({
        next: (updatedDiary) => {
          if (!updatedDiary.createdAt && this.diary?.createdAt) {
            updatedDiary.createdAt = this.diary.createdAt;
          }
          if (!updatedDiary.content && diary.content) {
            updatedDiary.content = diary.content;
          }
          this.diaryUpdated.emit(updatedDiary);
          this.isSubmitting = false;
        },
        error: (err) => {
          if (err.error && err.error.message) {
            this.errorMessage = err.error.message;
          } else if (err.error && typeof err.error === 'string') {
            this.errorMessage = err.error;
          } else {
            this.errorMessage = 'Error updating diary. Please check the console for details.';
          }
          this.isSubmitting = false;
        }
      });
    } else {
      this.diaryService.createDiary(diary).subscribe({
        next: (createdDiary) => {
          if (!createdDiary.content && diary.content) {
            createdDiary.content = diary.content;
          }
          this.isSubmitting = false;
          this.diaryUpdated.emit(createdDiary);
        },
        error: (err) => {
          if (err.error) {
            if (err.error.errors) {
              const validationErrors = Object.values(err.error.errors).flat();
              this.errorMessage = validationErrors.join(', ');
            } else if (err.error.message) {
              this.errorMessage = err.error.message;
            } else if (typeof err.error === 'string') {
              this.errorMessage = err.error;
            } else {
              this.errorMessage = `Error creating diary: ${err.status} ${err.statusText}`;
            }
          } else {
            this.errorMessage = `Error creating diary: ${err.status} ${err.statusText}`;
          }
          this.isSubmitting = false;
        }
      });
    }
  }

  onCancel(): void {
    this.diaryForm.reset();
    this.cancelled.emit();
  }
}


