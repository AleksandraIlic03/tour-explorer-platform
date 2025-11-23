import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TourProblemService } from '../tour-problem.service';
import { TourProblem, ProblemCategory, ProblemPriority } from '../model/tour-problem.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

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

  categories = [
    { value: ProblemCategory.Safety, label: 'Bezbednost' },
    { value: ProblemCategory.Navigation, label: 'Navigacija' },
    { value: ProblemCategory.Content, label: 'Sadržaj' },
    { value: ProblemCategory.Accessibility, label: 'Pristupačnost' },
    { value: ProblemCategory.Other, label: 'Ostalo' }
  ];

  priorities = [
    { value: ProblemPriority.Low, label: 'Nizak' },
    { value: ProblemPriority.Medium, label: 'Srednji' },
    { value: ProblemPriority.High, label: 'Visok' },
    { value: ProblemPriority.Critical, label: 'Kritičan' }
  ];

  constructor(
    private fb: FormBuilder,
    private tourProblemService: TourProblemService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.problemForm = this.fb.group({
      tourId: ['', [Validators.required, Validators.min(1)]],
      category: [ProblemCategory.Other, Validators.required],
      priority: [ProblemPriority.Medium, Validators.required],
      description: ['', [Validators.required, Validators.maxLength(2000)]],
      occurredAt: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Preuzmi ID trenutno ulogovanog korisnika
    this.authService.user$.subscribe(user => {
      this.currentUserId = user.id;
    });

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.problemId = +params['id'];
        this.loadProblem(this.problemId);
      }
    });
  }

  loadProblem(id: number): void {
    // Za edit mode, potrebno je učitati problem
    // Pošto backend nema pojedinačni GET endpoint, 
    // možete implementirati getById u servisu ili učitati iz liste
    // Za sada ćemo postaviti default vrednosti
    this.tourProblemService.getProblems(0, 100).subscribe({
      next: (result) => {
        const problem = result.results.find(p => p.id === id);
        if (problem) {
          this.problemForm.patchValue({
            tourId: problem.tourId,
            category: problem.category,
            priority: problem.priority,
            description: problem.description,
            occurredAt: new Date(problem.occurredAt).toISOString().slice(0, 16)
          });
        }
      },
      error: (err) => {
        console.error('Error loading problem:', err);
      }
    });
  }

  onSubmit(): void {
    if (this.problemForm.invalid) {
      return;
    }

    const formValue = this.problemForm.value;
    const problem: TourProblem = {
      id: this.problemId,
      tourId: +formValue.tourId,
      reporterId: this.currentUserId,
      category: +formValue.category,
      priority: +formValue.priority,
      description: formValue.description,
      occurredAt: new Date(formValue.occurredAt)
    };

    if (this.isEditMode) {
      this.tourProblemService.updateProblem(problem).subscribe({
        next: () => {
          this.router.navigate(['/tour-problem']);
        },
        error: (err) => {
          console.error('Error updating problem:', err);
          alert('Greška pri ažuriranju problema');
        }
      });
    } else {
      this.tourProblemService.createProblem(problem).subscribe({
        next: () => {
          this.router.navigate(['/tour-problem']);
        },
        error: (err) => {
          console.error('Error creating problem:', err);
          alert('Greška pri kreiranju problema');
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/tour-problem']);
  }
}
