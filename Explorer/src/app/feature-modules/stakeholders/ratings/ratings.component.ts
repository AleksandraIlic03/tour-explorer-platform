import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Rating } from '../model/rating.model';
import { RatingsService } from '../ratings.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-ratings',
  templateUrl: './ratings.component.html',
  styleUrls: ['./ratings.component.css']
})
export class RatingsComponent implements OnInit, OnDestroy {
  ratings: Rating[] = [];
  newRating: Partial<Rating> = { score: 5, comment: '' };
  editingId: number | null = null;
  currentUserId = 0;
  message: string = '';
  isError: boolean = false;

  private subs: Subscription[] = [];

  constructor(
    private ratingsService: RatingsService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadRatings();
    this.subs.push(
      this.authService.user$.subscribe(u => this.currentUserId = u?.id || 0)
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  loadRatings(): void {
    this.ratingsService.getAll().subscribe({
      next: (r) => {
        this.ratings = r || [];
        console.log('Učitane ocene:', this.ratings);
      },
      error: (err) => {
        console.error('Greška pri učitavanju ocena:', err);
        this.showMessage('Greška pri učitavanju ocena: ' + (err.error?.message || err.message), true);
      }
    });
  }

  addRating(): void {
    if (!this.newRating.score) { return; }
    const payload = {
      score: this.newRating.score as number,
      comment: this.newRating.comment || ''
    };
    console.log('Slanje ocene:', payload);

    this.ratingsService.create(payload).subscribe({
      next: (created) => {
        console.log('Ocena kreirana:', created);
        this.showMessage('Ocena uspešno dodata!', false);
        this.newRating = { score: 5, comment: '' };
        this.loadRatings();
      },
      error: (err) => {
        console.error('Greška pri dodavanju ocene:', err);
        this.showMessage('Greška pri dodavanju ocene: ' + (err.error?.message || err.message), true);
      }
    });
  }

  startEdit(r: Rating): void {
    this.editingId = r.id || null;
    this.newRating = { score: r.score, comment: r.comment };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.newRating = { score: 5, comment: '' };
  }

  updateRating(): void {
    if (this.editingId == null) { return; }
    const payload = {
      score: this.newRating.score as number,
      comment: this.newRating.comment || ''
    };
    this.ratingsService.update(this.editingId, payload).subscribe({
      next: () => {
        this.showMessage('Ocena uspešno izmenjena!', false);
        this.cancelEdit();
        this.loadRatings();
      },
      error: (err) => {
        console.error('Greška pri izmeni ocene:', err);
        this.showMessage('Greška pri izmeni ocene: ' + (err.error?.message || err.message), true);
      }
    });
  }

  deleteRating(id?: number): void {
    if (!id) { return; }
    this.ratingsService.delete(id).subscribe({
      next: () => {
        this.showMessage('Ocena uspešno obrisana!', false);
        this.loadRatings();
      },
      error: (err) => {
        console.error('Greška pri brisanju ocene:', err);
        this.showMessage('Greška pri brisanju ocene: ' + (err.error?.message || err.message), true);
      }
    });
  }

  canEdit(r: Rating): boolean {
    return !!r && r.userId === this.currentUserId;
  }

  showMessage(msg: string, isError: boolean): void {
    this.message = msg;
    this.isError = isError;
    setTimeout(() => this.message = '', 5000);
  }
}
