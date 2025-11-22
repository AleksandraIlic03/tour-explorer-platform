import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Tour, TourDifficulty, TourStatus } from '../model/tour.model';
import { TourAuthoringService } from '../tour-authoring.service';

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

  constructor(private service: TourAuthoringService) {
  }

  ngOnChanges(): void {
    if (this.shouldEdit && this.tour) {
        this.tourForm.patchValue(this.tour);
    } else {
        this.tourForm.reset({
          name: '',
          description: '',
          difficulty: null,
          tags: [],
          price: 0,
          status: 'Draft'
        });
    }
  }

  tourForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    difficulty: new FormControl<TourDifficulty | null>(null, [Validators.required]),
    tags: new FormControl<string[]>([]),
    price: new FormControl(0.0, [Validators.required]),
    status: new FormControl<TourStatus>('Draft')
  });

  addTour(): void {
    const tour: Tour = {
      name: this.tourForm.value.name || "",
      description: this.tourForm.value.description || "",
      difficulty: this.tourForm.value.difficulty || 'Easy',
      tags: this.tourForm.value.tags || [],
      price: 0.0,
      status: 'Draft',
      authorId: this.authorId
    };
    this.service.addTour(tour).subscribe({
      next: (tour) => { this.tourUpdated.emit(tour) }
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
      authorId: this.authorId
    };
    tour.id = this.tour.id;
    this.service.updateTour(tour).subscribe({
      next: (tour) => { this.tourUpdated.emit(tour);}
    });
  }
}
