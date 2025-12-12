import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TourDisplayService } from '../../services/tour-display.service';

export interface Review {
  id?: number;
  tourId: number;
  userId: number;
  rating: number;
  comment: string;
}

@Component({
  selector: 'app-review-form',
  templateUrl: './review-form.component.html',
  styleUrls: ['./review-form.component.scss']
})
export class ReviewFormComponent implements OnChanges {

  @Output() reviewUpdated = new EventEmitter<Review>();
  @Input() review?: Review;
  @Input() tourId!: number; // tour za koji se dodaje/menja review
  @Input() userId!: number; // id trenutnog korisnika
  @Input() shouldEdit: boolean = false;

  reviewForm: FormGroup;
  ratings = [1, 2, 3, 4, 5];
  selectedTabIndex: number = 0;

  constructor(private tourDisplayService: TourDisplayService) {
    this.reviewForm = new FormGroup({
      rating: new FormControl(5, [Validators.required]),
      comment: new FormControl('', [Validators.required])
    });
  }

  ngOnChanges(): void {
    if (this.shouldEdit && this.review) {
      this.reviewForm.patchValue({
        rating: this.review.rating,
        comment: this.review.comment
      });
    } else {
      this.reviewForm.reset({
        rating: 5,
        comment: ''
      });
    }
  }

  addReview(): void {
    if (this.reviewForm.invalid) return;

    const payload: Review = {
      ...this.reviewForm.value,
      tourId: this.tourId,
      userId: this.userId
    };

    this.tourDisplayService.addReview(payload).subscribe({
      next: (createdReview) => {
        this.reviewUpdated.emit(createdReview);
        this.reviewForm.reset({ rating: 5, comment: '' });
      },
      error: (err) => {
        console.error('Error adding review:', err);
        alert('Error adding review.');
      }
    });
  }

  updateReview(): void {
    if (this.reviewForm.invalid || !this.review?.id) return;

    this.tourDisplayService.updateReview(this.review.id, this.reviewForm.value).subscribe({
      next: (updatedReview) => {
        this.reviewUpdated.emit(updatedReview);
      },
      error: (err) => {
        console.error('Error updating review:', err);
        alert('Error updating review.');
      }
    });
  }
}
