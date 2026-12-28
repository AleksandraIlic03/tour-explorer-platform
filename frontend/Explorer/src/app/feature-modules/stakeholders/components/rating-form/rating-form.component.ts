import { Component, EventEmitter, Input, OnInit, OnChanges, Output } from '@angular/core';
import { Rating } from '../../models/rating.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-rating-form',
  templateUrl: './rating-form.component.html',
  styleUrls: ['./rating-form.component.css']
})
export class RatingFormComponent implements OnInit, OnChanges {
  @Input() rating: Rating | null = null;
  @Output() ratingSubmitted = new EventEmitter<{ score: number; comment: string }>();
  @Output() cancelled = new EventEmitter<void>();

  formData: { score: number; comment: string } = { score: 0, comment: '' };
  hoveredStar: number = 0;

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.updateFormData();
  }

  ngOnChanges(): void {
    this.updateFormData();
  }

  private updateFormData(): void {
    if (this.rating) {
     
      this.formData = {
        score: this.rating.score,
        comment: this.rating.comment || ''
      };
    } else {
      
      this.formData = { score: 0, comment: '' };
    }
  }

  setRating(star: number): void {
    this.formData.score = star;
  }

  onSubmit(): void {
    if (!this.formData.score || this.formData.score < 1 || this.formData.score > 5) {
      this.toastService.warning('Please select a rating from 1 to 5 stars.');
      return;
    }
    this.ratingSubmitted.emit(this.formData);
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  get isEditMode(): boolean {
    return this.rating !== null;
  }
}
