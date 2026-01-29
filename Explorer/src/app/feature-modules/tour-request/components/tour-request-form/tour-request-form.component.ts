import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TourRequestService } from 'src/app/feature-modules/tour-request/tour-request.service';
import { Router } from '@angular/router';
import { TourRequest } from 'src/app/feature-modules/tour-request/model/tour-request.model';

@Component({
  selector: 'xp-tour-request-form',
  templateUrl: './tour-request-form.component.html',
  styleUrls: ['./tour-request-form.component.css']
})
export class TourRequestFormComponent implements OnInit {

  requestForm = new FormGroup({
    authorId: new FormControl('', [Validators.required]),
    difficulty: new FormControl(0, [Validators.required]),
    description: new FormControl('', [Validators.required]),
    maxPrice: new FormControl(0, [Validators.required, Validators.min(0)]),
    tags: new FormControl(''),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
  });

  authors: any[] = [];

  constructor(private service: TourRequestService, private router: Router) { }

  ngOnInit(): void {
    this.service.getAllAuthors().subscribe({
      next: (result) => {
        this.authors = result;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  onLocationSelected(location: {latitude: number, longitude: number}): void {
    this.requestForm.patchValue({
      latitude: location.latitude,
      longitude: location.longitude
    });
  }

  onCancel(): void {
    this.router.navigate(['/tour-request']);
  }

  create(): void {
    if (this.requestForm.valid) {
      const val = this.requestForm.value;
      
      let difficultyString = 'Easy';
      const diffNumber = Number(val.difficulty);
      
      if (diffNumber === 1) difficultyString = 'Medium';
      else if (diffNumber === 2) difficultyString = 'Hard';

      const newRequest: TourRequest = {
        authorId: Number(val.authorId),
        difficulty: difficultyString,
        description: val.description || '',
        maxPrice: Number(val.maxPrice),
        tags: val.tags ? val.tags.split(',').map((t: string) => t.trim()) : [],
        status: 'Pending',
        location: {
          latitude: Number(val.latitude),
          longitude: Number(val.longitude)
        }
      };

      this.service.createRequest(newRequest).subscribe({
        next: () => {
          this.router.navigate(['/tour-request']);
        },
        error: (err) => {
          console.error(err);
        }
      });
    }
  }
}