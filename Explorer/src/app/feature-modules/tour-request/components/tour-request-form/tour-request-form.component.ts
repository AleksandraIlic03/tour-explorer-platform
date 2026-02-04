import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TourRequestService } from 'src/app/feature-modules/tour-request/tour-request.service';
import { Router, ActivatedRoute } from '@angular/router';
import { TourRequest } from 'src/app/feature-modules/tour-request/model/tour-request.model';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';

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
    tags: new FormControl<string[]>([]),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),
  });

  authors: any[] = [];
  isEditMode: boolean = false;
  requestId: number = 0;
  premiumStatusMap = new Map<number, boolean>();

  constructor(
    private service: TourRequestService, 
    private router: Router, 
    private route: ActivatedRoute,
    private premiumService: PremiumService
  ) { }

  ngOnInit(): void {
    this.service.getAllAuthors().subscribe({
      next: (result) => {
        this.authors = result;
        this.loadPremiumStatuses();
      },
      error: (err) => {
        console.error(err);
      }
    });
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.requestId = +params['id'];
        this.loadRequestData(this.requestId);
      }
    });
  }

  private loadPremiumStatuses(): void {
    if (this.authors.length === 0) return;
    
    const userIds = this.authors.map(a => a.id).filter(id => id !== undefined) as number[];
    
    if (userIds.length === 0) return;

    this.premiumService.batchGetStatus(userIds).subscribe({
      next: (statusMap) => {
        this.premiumStatusMap = statusMap;
      },
      error: (err) => {
        console.error('Error loading premium statuses:', err);
      }
    });
  }

  isPremiumUser(userId: number | undefined): boolean {
    if (!userId) return false;
    return this.premiumStatusMap.get(userId) || false;
  }

  loadRequestData(id: number): void {
    this.service.getRequest(id).subscribe({
      next: (request: TourRequest) => {
        let diffNumber = 0; 
        if(request.difficulty === 'Medium') diffNumber = 1;
        if(request.difficulty === 'Hard') diffNumber = 2;

        this.requestForm.patchValue({
          authorId: request.authorId.toString(),
          difficulty: diffNumber,
          description: request.description,
          maxPrice: request.maxPrice,
          tags: request.tags,
          latitude: request.location.latitude,
          longitude: request.location.longitude
        });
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
        id: this.isEditMode ? this.requestId : undefined,
        authorId: Number(val.authorId),
        difficulty: difficultyString,
        description: val.description || '',
        maxPrice: Number(val.maxPrice),
        tags: val.tags || [],
        status: 'Pending',
        location: {
          latitude: Number(val.latitude),
          longitude: Number(val.longitude)
        }
      };

      if (this.isEditMode) {
        this.service.updateRequest(newRequest).subscribe({
          next: () => { this.router.navigate(['/tour-request']); },
          error: (err) => console.error(err)
        });
      }else{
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
}