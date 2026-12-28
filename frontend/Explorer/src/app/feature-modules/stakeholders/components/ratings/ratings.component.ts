import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Rating } from '../../models/rating.model';
import { RatingsService } from '../../services/ratings.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-ratings',
  templateUrl: './ratings.component.html',
  styleUrls: ['./ratings.component.css']
})
export class RatingsComponent implements OnInit, OnDestroy {
  ratings: Rating[] = [];
  userRating: Rating | null = null;
  otherRatings: Rating[] = [];
  editingRating: Rating | null = null;
  currentUserId = 0;
  message: string = '';
  isError: boolean = false;
  
  // Za direktnu manipulaciju u template-u
  currentScore: number = 0;
  currentComment: string = '';
  hoveredStar: number = 0;

  private subs: Subscription[] = [];

  constructor(
    private ratingsService: RatingsService,
    private authService: AuthService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.subs.push(
      this.authService.user$.subscribe(u => {
        this.currentUserId = u?.id || 0;
        this.loadRatings();
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  loadRatings(): void {
    this.ratingsService.getAll().subscribe({
      next: (r) => {
        this.ratings = r || [];
        this.separateRatings();
      },
      error: (err) => {
        this.showMessage('Error loading ratings: ' + (err.error?.message || err.message), true);
      }
    });
  }

  private separateRatings(): void {
    this.userRating = this.ratings.find(r => r.userId === this.currentUserId) || null;
    this.otherRatings = this.ratings.filter(r => r.userId !== this.currentUserId);
    
    // Postavi trenutne vrednosti
    if (this.userRating) {
      this.currentScore = this.userRating.score;
      this.currentComment = this.userRating.comment || '';
    } else {
      this.currentScore = 0;
      this.currentComment = '';
    }
  }

  setRating(star: number): void {
    this.currentScore = star;
  }

  onSubmit(): void {
    if (!this.currentScore || this.currentScore < 1 || this.currentScore > 5) {
      this.toastService.warning('Please select a rating from 1 to 5 stars');
      return;
    }

    const formData = {
      score: this.currentScore,
      comment: this.currentComment
    };

    if (this.editingRating) {
      this.updateRating(this.editingRating.id!, formData);
    } else {
      this.addRating(formData);
    }
  }

  onCancel(): void {
    this.editingRating = null;
    if (this.userRating) {
      this.currentScore = this.userRating.score;
      this.currentComment = this.userRating.comment || '';
    }
  }

  private addRating(formData: { score: number; comment: string }): void {
    this.ratingsService.create(formData).subscribe({
      next: () => {
        this.showMessage('Rating added successfully!', false);
        this.editingRating = null;
        this.loadRatings();
      },
      error: (err) => {
        const errorMsg = err.error?.message || err.error || err.statusText || err.message;
        if (err.status === 400 && errorMsg.includes('Već ste ocenili')) {
          this.showMessage('You have already rated the application. You can only edit your existing rating.', true);
        } else {
          this.showMessage('Error adding rating: ' + errorMsg, true);
        }
      }
    });
  }

  startEdit(r: Rating): void {
    this.editingRating = { ...r };
    this.currentScore = r.score;
    this.currentComment = r.comment || '';
  }

  private updateRating(id: number, formData: { score: number; comment: string }): void {
    this.ratingsService.update(id, formData).subscribe({
      next: () => {
        this.showMessage('Rating updated successfully!', false);
        this.editingRating = null;
        this.loadRatings();
      },
      error: (err) => {
        this.showMessage('Error updating rating: ' + (err.error?.message || err.message), true);
      }
    });
  }

  deleteRating(id?: number): void {
    if (!id) { return; }
    
    if (!confirm('Are you sure you want to delete your rating?')) {
      return;
    }
    
    this.ratingsService.delete(id).subscribe({
      next: () => {
        this.showMessage('Rating deleted successfully!', false);
        this.editingRating = null;
        this.loadRatings();
      },
      error: (err) => {
        this.showMessage('Error deleting rating: ' + (err.error?.message || err.message), true);
      }
    });
  }

  showMessage(msg: string, isError: boolean): void {
    this.message = msg;
    this.isError = isError;
    setTimeout(() => this.message = '', 5000);
  }
}
