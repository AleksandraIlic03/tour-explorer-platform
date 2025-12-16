import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TourDisplayService } from '../../services/tour-display.service';
import { ReviewEdit } from '../../models/review.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-review-form',
  templateUrl: './review-form.component.html',
  styleUrls: ['./review-form.component.css']
})
export class ReviewFormComponent implements OnInit {

  reviewForm: FormGroup;
  ratings = [1, 2, 3, 4, 5];
  tourId!: number;
  reviewId?: number;
  shouldEdit = false;
  images: { file?: File, url: string, base64: string, contentType?: string }[] = [];
  existingProgress: number = 0; // Store existing progress value

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tourService: TourDisplayService,
    private authService: AuthService
  ) {
    this.reviewForm = new FormGroup({
      grade: new FormControl(5, Validators.required),
      comment: new FormControl('', Validators.required)
    });
  }

  ngOnInit(): void {
  this.route.paramMap.subscribe(params => {
    console.log('PARAMS:', params.keys);

    this.tourId = Number(params.get('tourId'));

    if (params.has('reviewId')) {
      this.reviewId = Number(params.get('reviewId'));
      this.shouldEdit = true;
    } else {
      this.shouldEdit = false;
    }

    console.log('shouldEdit:', this.shouldEdit, 'reviewId:', this.reviewId);
    if (this.shouldEdit && this.reviewId) {
      // Učitaj celu turu i pronađi review po reviewId
      this.tourService.getTourById(this.tourId).subscribe(tour => {
        const existingReview = tour.reviews?.find(r => r.id === this.reviewId);
        if (existingReview) {
          // Sačuvaj postojeći progress
          this.existingProgress = existingReview.progress ?? 0;
          
          // Popuni formu
          this.reviewForm.patchValue({
            grade: existingReview.grade,
            comment: existingReview.comment
          });

          this.images = existingReview.images?.map(img => {
            // Type guard: check if img is ReviewImage (object) or string
            if (typeof img === 'string') {
              return {
                file: undefined,
                url: img,
                base64: img,
                contentType: 'image/jpeg'
              };
            } else {
              return {
                file: undefined,
                url: `data:${img.contentType};base64,${img.data}`,
                base64: `data:${img.contentType};base64,${img.data}`,
                contentType: img.contentType
              };
            }
          }) || [];
        } else {
          console.warn('Review not found in tour data');
        }
      });
    }
  });
}

  onSubmit() {
    if (this.reviewForm.invalid) {
      Object.keys(this.reviewForm.controls).forEach(key => {
        this.reviewForm.get(key)?.markAsTouched();
      });
      return;
    }

    const user = this.authService.user$.value;
    console.log('User object:', user);
    
    const userId = user?.id;
    const username = user?.username || 'Unknown';
    
    if (!userId) {
      alert('User ID not found. Please log in again.');
      return;
    }

    const backendImages = this.images.map((img, index) => {
      let base64Data = img.base64;
      if (base64Data.includes(',')) {
        base64Data = base64Data.split(',')[1];
      }
      
      return {
        data: base64Data,
        contentType: img.contentType,
        order: index
      };
    });

    // Kreiraj payload sa SVIM poljima koje backend očekuje
    const payload: any = {
      grade: this.reviewForm.value.grade,
      comment: this.reviewForm.value.comment,
      images: backendImages,
      reviewTime: new Date().toISOString(), // trenutno vreme
      progress: this.shouldEdit ? this.existingProgress : 0, // Use existing progress for edit, 0 for new
      touristID: Number(userId),
      tourID: this.tourId,
      touristUsername: username || 'Unknown'
    };

    if (this.shouldEdit && this.reviewId) {
      payload.id = this.reviewId;
    }

    console.log('Sending FULL payload to backend:', JSON.stringify(payload, null, 2));

    if (this.shouldEdit && this.reviewId) {
      this.tourService.updateReview(this.reviewId, payload).subscribe({
        next: () => {
          this.router.navigate([`/public/tours/${this.tourId}`]);
        },
        error: (error) => {
          console.error('Error updating review:', error);
          console.error('Error response:', error.error);
          // Pokušajte da pročitate detalje greške
          if (error.error) {
            alert(`Failed to update review: ${JSON.stringify(error.error)}`);
          } else {
            alert('Failed to update review. Please try again.');
          }
        }
      });
    } else {
      this.tourService.addReview(payload).subscribe({
        next: () => {
          this.router.navigate([`/public/tours/${this.tourId}`]);
        },
        error: (error) => {
          console.error('Error adding review:', error);
          console.error('Error response:', error.error);
          // Pokušajte da pročitate detalje greške
          if (error.error) {
            alert(`Failed to add review: ${JSON.stringify(error.error)}`);
          } else {
            alert('Failed to add review. Please try again.');
          }
        }
      });
    }
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    console.log('Files selected:', files.length);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      console.log('Processing file:', file.name, file.type);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        console.log('File loaded, adding to images array');
        this.images.push({ 
          file, 
          url: e.target.result,
          base64: e.target.result,
          contentType: file.type
        });
        console.log('Images array length:', this.images.length);
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number) {
    this.images.splice(index, 1);
  }
}