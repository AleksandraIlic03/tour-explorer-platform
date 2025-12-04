import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Tour, TourDifficulty, TourStatus } from '../model/tour.model';
import { TourAuthoringService } from '../tour-authoring.service';
import { CreateKeyPointDto, KeyPoint } from '../model/key-point.model';

@Component({
  selector: 'xp-tour-form',
  templateUrl: './tour-form.component.html',
  styleUrls: ['./tour-form.component.css']
})
export class TourFormComponent implements OnChanges {

  @Output() tourUpdated = new EventEmitter<Tour>();
  @Input() tour: Tour;
  @Input() shouldEdit: boolean = false;
  @Input() authorId: number;

  difficulties = ["Easy", "Medium", "Hard"];
  statuses = ["Draft", "Published", "Archived"];
  tags: string[] = [];
  
  // Key Points management
  keyPoints: KeyPoint[] = [];
  showKeyPointForm: boolean = false;
  editingKeyPoint?: KeyPoint;
  selectedTabIndex: number = 0;
  showRoute: boolean = false;

  constructor(private service: TourAuthoringService) {
  }

  ngOnChanges(): void {
    if (this.shouldEdit && this.tour) {
        this.tourForm.patchValue(this.tour);
        this.keyPoints = this.tour.keyPoints ? [...this.tour.keyPoints].sort((a, b) => a.position - b.position) : [];
    } else {
        this.tourForm.reset({
          name: '',
          description: '',
          difficulty: null,
          tags: [],
          price: 0,
          status: 'Draft'
        });
        this.keyPoints = [];
    }
    this.editingKeyPoint = undefined;
    this.showKeyPointForm = false;
  }

  tourForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    difficulty: new FormControl<TourDifficulty | null>(null, [Validators.required]),
    tags: new FormControl<string[]>([]),
    price: new FormControl(0.0, [Validators.required]),
    status: new FormControl<TourStatus>('Draft')
  });

  get canEditKeyPoints(): boolean {
    return this.tourForm.value.status === 'Draft';
  }

  addTour(): void {
    const tour: Tour = {
      name: this.tourForm.value.name || "",
      description: this.tourForm.value.description || "",
      difficulty: this.tourForm.value.difficulty || 'Easy',
      tags: this.tourForm.value.tags || [],
      price: 0.0,
      status: 'Draft',
      authorId: this.authorId,
      keyPoints: []
    };
    this.service.addTour(tour).subscribe({
      next: (tour) => { 
        this.tour = tour;
        this.keyPoints = tour.keyPoints ? [...tour.keyPoints].sort((a, b) => a.position - b.position) : [];
        this.tourUpdated.emit(tour);
      }
    });
  }

  updateTour(): void {
    const tour: Tour = {
      name: this.tourForm.value.name || "",
      description: this.tourForm.value.description || "",
      difficulty: this.tourForm.value.difficulty || 'Easy',
      tags: this.tourForm.value.tags || [],
      price: this.tourForm.value.price || 0.0,
      status: this.tourForm.value.status || 'Draft',
      authorId: this.authorId,
      keyPoints: this.keyPoints
    };
    tour.id = this.tour.id;
    this.service.updateTour(tour).subscribe({
      next: (tour) => { 
        this.tour = tour;
        this.keyPoints = tour.keyPoints ? [...tour.keyPoints].sort((a, b) => a.position - b.position) : [];
        this.tourUpdated.emit(tour);
      }
    });
  }

  // Key Point operations
  onShowAddKeyPointForm(): void {
    this.editingKeyPoint = undefined;
    this.showKeyPointForm = true;
  }

  onEditKeyPoint(keyPoint: KeyPoint): void {
    this.editingKeyPoint = keyPoint;
    this.showKeyPointForm = true;
  }

  onKeyPointSubmitted(keyPointDto: CreateKeyPointDto): void {
    if (!this.tour?.id) {
      alert('Please save the tour first before adding key points.');
      return;
    }

    if (this.editingKeyPoint && this.editingKeyPoint.id) {
      // Update existing key point
      this.service.updateKeyPoint(this.tour.id, this.editingKeyPoint.id, keyPointDto).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
          this.showKeyPointForm = false;
          this.editingKeyPoint = undefined;
          // Ne emitujemo tourUpdated da ostanemo na stranici za editovanje
        },
        error: (err) => {
          console.error('Error updating key point:', err);
          alert('Error updating key point.');
        }
      });
    } else {
      // Add new key point
      this.service.addKeyPoint(this.tour.id, keyPointDto).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
          this.showKeyPointForm = false;
          // Ne emitujemo tourUpdated da ostanemo na stranici za editovanje
        },
        error: (err) => {
          console.error('Error adding key point:', err);
          alert('Error adding key point.');
        }
      });
    }
  }

  onKeyPointFormCancelled(): void {
    this.showKeyPointForm = false;
    this.editingKeyPoint = undefined;
  }

  onDeleteKeyPoint(keyPointId: number): void {
    if (!this.tour?.id) return;

    if (confirm('Are you sure you want to delete this key point?')) {
      this.service.removeKeyPoint(this.tour.id, keyPointId).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
          // Ne emitujemo tourUpdated da ostanemo na stranici za editovanje
        },
        error: (err) => {
          console.error('Error deleting key point:', err);
          alert('Error deleting key point.');
        }
      });
    }
  }

  onReorderKeyPoints(orderedIds: number[]): void {
    if (!this.tour?.id) return;

    this.service.reorderKeyPoints(this.tour.id, { orderedKeyPointIds: orderedIds }).subscribe({
      next: (updatedTour) => {
        this.tour = updatedTour;
        this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
        // Ne emitujemo tourUpdated da ne bismo osvježili parent komponentu i vratili se na listu
      },
      error: (err) => {
        console.error('Error reordering key points:', err);
        alert('Error reordering key points.');
      }
    });
  }

  toggleRoute(): void {
    this.showRoute = !this.showRoute;
  }
}
