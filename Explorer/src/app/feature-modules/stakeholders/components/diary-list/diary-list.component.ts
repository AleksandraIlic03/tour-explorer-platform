import { Component, OnInit } from '@angular/core';
import { Diary } from '../../models/diary.model';
import { DiaryService } from '../../services/diary.service';

@Component({
  selector: 'xp-diary-list',
  templateUrl: './diary-list.component.html',
  styleUrls: ['./diary-list.component.css']
})
export class DiaryListComponent implements OnInit {

  diaries: Diary[] = [];
  selectedDiary: Diary | undefined;
  shouldRenderDiaryDetails: boolean = false;
  shouldRenderDiaryForm: boolean = false;
  shouldEdit: boolean = false;
  isLoading = false;
  errorMessage = '';

  constructor(private diaryService: DiaryService) {}

  ngOnInit(): void {
    this.loadDiaries();
  }

  loadDiaries(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const cachedDiaries = this.getCachedDiaries();
    
    this.diaryService.getMyDiaries().subscribe({
      next: (result) => {
        if (result && result.length > 0) {
          this.diaries = result;
          this.saveCachedDiaries(result);
        } else if (cachedDiaries && cachedDiaries.length > 0) {
          this.diaries = cachedDiaries;
        } else {
          this.diaries = [];
        }
        
        this.isLoading = false;
      },
      error: (err) => {
        const cachedDiaries = this.getCachedDiaries();
        if (cachedDiaries && cachedDiaries.length > 0) {
          this.diaries = cachedDiaries;
        } else {
          this.errorMessage = 'Error loading diaries.';
        }
        this.isLoading = false;
      }
    });
  }

  private getCachedDiaries(): Diary[] {
    try {
      const cached = localStorage.getItem('diaries_cache');
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (e) {
      return [];
    }
    return [];
  }

  private saveCachedDiaries(diaries: Diary[]): void {
    try {
      localStorage.setItem('diaries_cache', JSON.stringify(diaries));
    } catch (e) {
    }
  }

  onCreate(): void {
    this.shouldEdit = false;
    this.selectedDiary = undefined;
    this.shouldRenderDiaryForm = true;
    this.shouldRenderDiaryDetails = false;
  }

  onView(diary: Diary): void {
    this.selectedDiary = diary;
    this.shouldRenderDiaryDetails = true;
    this.shouldRenderDiaryForm = false;
  }

  onEdit(diary: Diary): void {
    this.selectedDiary = diary;
    this.shouldEdit = true;
    this.shouldRenderDiaryForm = true;
    this.shouldRenderDiaryDetails = false;
  }

  onDelete(diary: Diary): void {
    if (!diary.id) {
      return;
    }

    const confirmed = confirm(`Are you sure you want to delete diary "${diary.name}"?`);
    if (!confirmed) {
      return;
    }

    this.diaryService.deleteDiary(diary.id).subscribe({
      next: () => {
        this.diaries = this.diaries.filter(d => d.id !== diary.id);
        this.saveCachedDiaries(this.diaries);
        this.shouldRenderDiaryDetails = false;
        this.selectedDiary = undefined;
      },
      error: () => {
        this.diaries = this.diaries.filter(d => d.id !== diary.id);
        this.saveCachedDiaries(this.diaries);
        this.shouldRenderDiaryDetails = false;
        this.selectedDiary = undefined;
      }
    });
  }

  onDiaryUpdated(diary?: Diary): void {
    this.shouldRenderDiaryForm = false;
    
    if (diary && diary.id) {
      const existingIndex = this.diaries.findIndex(d => d.id === diary.id);
      if (existingIndex >= 0) {
        const existingDiary = this.diaries[existingIndex];
        if (!diary.createdAt && existingDiary.createdAt) {
          diary.createdAt = existingDiary.createdAt;
        }
        if (!diary.content && existingDiary.content) {
          diary.content = existingDiary.content;
        }
        this.diaries[existingIndex] = diary;
        
        if (this.selectedDiary?.id === diary.id) {
          this.selectedDiary = diary;
          this.shouldRenderDiaryDetails = true;
        } else {
          this.shouldRenderDiaryDetails = false;
          this.selectedDiary = undefined;
        }
      } else {
        this.diaries.push(diary);
        this.shouldRenderDiaryDetails = false;
        this.selectedDiary = undefined;
      }
      this.saveCachedDiaries(this.diaries);
    } else {
      this.shouldRenderDiaryDetails = false;
      this.selectedDiary = undefined;
      setTimeout(() => {
        this.loadDiaries();
      }, 100);
    }
  }

  onDiaryDeleted(diaryId: number): void {
    this.loadDiaries();
    this.shouldRenderDiaryDetails = false;
    this.selectedDiary = undefined;
  }

  onEditRequested(diary: Diary): void {
    this.onEdit(diary);
  }

  onFormCancelled(): void {
    this.shouldRenderDiaryForm = false;
    this.selectedDiary = undefined;
  }
}
