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
  editingRating: Rating | null = null;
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

  onRatingSubmitted(formData: { score: number; comment: string }): void {
    if (this.editingRating) {
      // Izmena postojeće ocene
      this.updateRating(this.editingRating.id!, formData);
    } else {
      // Dodavanje nove ocene
      this.addRating(formData);
    }
  }

  onFormCancelled(): void {
    this.editingRating = null;
  }

  private addRating(formData: { score: number; comment: string }): void {
    console.log('Slanje ocene:', formData);

    this.ratingsService.create(formData).subscribe({
      next: (created) => {
        console.log('Ocena kreirana:', created);
        this.showMessage('Ocena uspešno dodata!', false);
        this.loadRatings();
      },
      error: (err) => {
        console.error('Greška pri dodavanju ocene:', err);
        const errorMsg = err.error?.message || err.error || err.statusText || err.message;
        if (err.status === 400 && errorMsg.includes('Već ste ocenili')) {
          this.showMessage('Već ste ocenili aplikaciju. Možete samo izmeniti postojeću ocenu.', true);
        } else {
          this.showMessage('Greška pri dodavanju ocene: ' + errorMsg, true);
        }
      }
    });
  }

  startEdit(r: Rating): void {
    this.editingRating = r;
  }

  private updateRating(id: number, formData: { score: number; comment: string }): void {
    this.ratingsService.update(id, formData).subscribe({
      next: () => {
        this.showMessage('Ocena uspešno izmenjena!', false);
        this.editingRating = null;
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
