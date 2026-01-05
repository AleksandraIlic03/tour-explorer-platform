import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { Diary } from '../../models/diary.model';
import { DiaryService } from '../../services/diary.service';

@Component({
  selector: 'xp-diary-details',
  templateUrl: './diary-details.component.html',
  styleUrls: ['./diary-details.component.css']
})
export class DiaryDetailsComponent implements OnChanges {

  @Input() diary: Diary | undefined;
  @Output() diaryDeleted = new EventEmitter<number>();
  @Output() editRequested = new EventEmitter<Diary>();

  isDeleting = false;
  errorMessage = '';

  constructor(private diaryService: DiaryService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['diary'] && this.diary) {
      this.errorMessage = '';
    }
  }

  onEdit(): void {
    if (this.diary) {
      this.editRequested.emit(this.diary);
    }
  }

  onDelete(): void {
    if (!this.diary?.id) {
      return;
    }

    const confirmed = confirm(`Are you sure you want to delete diary "${this.diary.name}"?`);
    if (!confirmed) {
      return;
    }

    this.isDeleting = true;
    this.diaryService.deleteDiary(this.diary.id).subscribe({
      next: () => {
        this.diaryDeleted.emit(this.diary!.id);
        this.isDeleting = false;
      },
      error: () => {
        this.errorMessage = 'Error deleting diary.';
        this.isDeleting = false;
      }
    });
  }

  getLocationDisplay(): string {
    if (!this.diary) return 'Not set';
    
    if (this.diary.city && this.diary.country) {
      return `${this.diary.city}, ${this.diary.country}`;
    } else if (this.diary.country) {
      return this.diary.country;
    } else if (this.diary.city) {
      return this.diary.city;
    }
    return 'Not set';
  }

  getStatusDisplay(): string {
    if (!this.diary) return '';
    return this.diary.status === 0 ? 'Draft' : 'Published';
  }
}

