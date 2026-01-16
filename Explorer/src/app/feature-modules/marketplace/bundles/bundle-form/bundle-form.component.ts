import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Bundle, BundleStatus } from '../bundle.model';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model'; 
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'xp-bundle-form',
  templateUrl: './bundle-form.component.html',
  styleUrls: ['./bundle-form.component.css']
})
export class BundleFormComponent implements OnInit, OnChanges {
  @Input() bundle: Bundle | null = null;
  @Output() closeForm = new EventEmitter<Bundle | null>();

  bundleForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required]),
    price: new FormControl(0, [Validators.required, Validators.min(0)]),
    tours: new FormControl([], [Validators.required])
  });

  tours: Tour[] = [];
  user: User | undefined;

  constructor(
    private tourService: TourAuthoringService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
      this.loadTours();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bundle'] && this.tours.length > 0) {
      this.patchFormValues();
    }
  }

  loadTours() {
    if(this.user){
        this.tourService.getToursByAuthor(this.user.id).subscribe({
            next: (result: any) => {
                this.tours = result.results ? result.results : result; 
                if (this.bundle) {
                    this.patchFormValues();
                }
            }
        });
    }
  }

  patchFormValues() {
    if (!this.bundle) return;

    this.bundleForm.patchValue({
      name: this.bundle.name,
      price: this.bundle.price,
    });
    
    const selectedTours = this.tours.filter(t => this.bundle!.tourIds.includes(t.id || 0));
    this.bundleForm.get('tours')?.setValue(selectedTours);
  }

  calculateTotalPrice(): number {
    const selectedTours: Tour[] = this.bundleForm.get('tours')?.value || [];
    return selectedTours.reduce((sum, tour) => sum + (tour.price || 0), 0);
  }

  submit(): void {
    if (this.bundleForm.invalid) return;

    const selectedTours: Tour[] = this.bundleForm.get('tours')?.value;
    
    const newBundle: Bundle = {
      id: this.bundle ? this.bundle.id : 0,
      name: this.bundleForm.value.name,
      price: this.bundleForm.value.price,
      authorId: this.user!.id,
      tourIds: selectedTours.map(t => t.id!), 
      status: this.bundle ? this.bundle.status : BundleStatus.Draft
    };

    this.closeForm.emit(newBundle);
  }

  cancel(): void {
    this.closeForm.emit(null);
  }
}