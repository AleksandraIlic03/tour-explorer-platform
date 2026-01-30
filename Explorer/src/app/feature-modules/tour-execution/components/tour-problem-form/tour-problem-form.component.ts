import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TourProblemService } from '../../services/tour-problem.service';
import { TourProblem, ProblemCategory, ProblemPriority } from '../../models/tour-problem.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-tour-problem-form',
  templateUrl: './tour-problem-form.component.html',
  styleUrls: ['./tour-problem-form.component.css']
})
export class TourProblemFormComponent implements OnInit {
  problemForm: FormGroup;
  isEditMode = false;
  problemId?: number;
  currentUserId: number = 0;
  originalCreatedAt?: Date;
  userTours: { tourId: number, name: string }[] = [];
  problem?: TourProblem;

  hours: string[] = [];
  minutes: string[] = [];

  categories = [
    { value: ProblemCategory.Safety, label: 'Safety' },
    { value: ProblemCategory.Navigation, label: 'Navigation' },
    { value: ProblemCategory.Content, label: 'Content' },
    { value: ProblemCategory.Accessibility, label: 'Accessibility' },
    { value: ProblemCategory.Other, label: 'Other' }
  ];

  priorities = [
    { value: ProblemPriority.Low, label: 'Low' },
    { value: ProblemPriority.Medium, label: 'Medium' },
    { value: ProblemPriority.High, label: 'High' },
    { value: ProblemPriority.Critical, label: 'Critical' }
  ];

  constructor(
    private fb: FormBuilder,
    private tourProblemService: TourProblemService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    // Generate hours 00-23
    this.hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    // Generate minutes 00-59
    this.minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
    
    this.problemForm = this.fb.group({
      tourId: ['', [Validators.required, Validators.min(1)]],
      category: [ProblemCategory.Other, Validators.required],
      priority: [ProblemPriority.Medium, Validators.required],
      description: ['', [Validators.required, Validators.maxLength(2000)]],
      occurredDate: [null, Validators.required],
      occurredTime: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.currentUserId = user.id;
    });

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.problemId = +params['id'];
        this.loadProblem(this.problemId);
      } else {
        this.loadUserTours();
      }
    });
  }

  loadUserTours(): void {
    this.tourProblemService.getUserCompletedTours(this.currentUserId).subscribe({
      next: (tours) => {
        // Ukloni duplikate po tourId
        this.userTours = tours.filter(
          (t: any, index: number, self: any[]) =>
            self.findIndex(x => x.tourId === t.tourId) === index
        );

        if (this.userTours.length === 0 && !this.isEditMode) {
          this.toastService.info("You haven't been on any tours");
          this.router.navigate(['/tour-problem']);
        }
      },
      error: (err) => {
        this.toastService.error('Failed to load your tours');
      }
    });
  }

  /* loadProblem(id: number): void {
    this.tourProblemService.getProblems(0, 100).subscribe({
      next: (result) => {
        const problem = result.results.find(p => p.id === id);
        if (problem) {
          this.problem = problem;
          // Sačuvaj originalni createdAt da bi se sačuvao pri update-u
          this.originalCreatedAt = problem.createdAt;
          
          const date = new Date(problem.occurredAt);
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');

          this.problemForm.patchValue({
            tourId: problem.tourId,
            category: problem.category,
            priority: problem.priority,
            description: problem.description,
            occurredDate: date,
            occurredHour: hours,
            occurredMinute: minutes
          });
        }
      },
      error: (err) => {
      }
    });
  } */

  loadProblem(id: number): void {
    this.tourProblemService.getProblems(0, 100).subscribe({
      next: (result) => {
        const problem = result.results.find(p => p.id === id);
        if (problem) {
          this.problem = problem;
          this.originalCreatedAt = problem.createdAt;

          const date = new Date(problem.occurredAt);
          const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

          this.problemForm.patchValue({
            tourId: problem.tourId,
            category: problem.category,
            priority: problem.priority,
            description: problem.description,
            occurredDate: date,
            occurredTime: timeStr
          });
        }
      },
      error: () => {}
    });
  }

  onSubmit(): void {
    if (this.problemForm.invalid) {
      return;
    }

    const formValue = this.problemForm.value;
    
    // Combine date, hour and minute into a single Date object
    const dateObj = new Date(formValue.occurredDate);
    const [h, m] = (formValue.occurredTime as string).split(':').map(Number);
    dateObj.setHours(h, m, 0, 0);
    
    const problem: TourProblem = {
      id: this.problemId,
      tourId: +formValue.tourId,
      reporterId: this.currentUserId,
      category: +formValue.category,
      priority: +formValue.priority,
      description: formValue.description,
      occurredAt: dateObj,
      createdAt: this.isEditMode ? this.originalCreatedAt : undefined, // Sačuvaj originalni createdAt pri edit-u
      tourStatus: undefined
    };

    if (this.isEditMode) {
      this.tourProblemService.updateProblem(problem).subscribe({
        next: () => {
          this.toastService.success('Problem updated successfully');
          this.router.navigate(['/tour-problem']);
        },
        error: (err) => {
          this.toastService.error('Error updating problem');
        }
      });
    } else {
      this.tourProblemService.createProblem(problem).subscribe({
        next: () => {
          this.toastService.success('Problem reported successfully');
          this.router.navigate(['/tour-problem']);
        },
        error: (err) => {
          this.toastService.error('Error creating problem');
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/tour-problem']);
  }
}
