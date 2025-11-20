import { Component, OnInit } from '@angular/core';
import { TourProblemService } from '../tour-problem.service';
import { TourProblem, ProblemCategory, ProblemPriority } from '../model/tour-problem.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tour-problem-list',
  templateUrl: './tour-problem-list.component.html',
  styleUrls: ['./tour-problem-list.component.css']
})
export class TourProblemListComponent implements OnInit {
  problems: TourProblem[] = [];
  totalCount: number = 0;
  page: number = 0;
  pageSize: number = 10;

  // Enumi za prikaz u HTML-u
  ProblemCategory = ProblemCategory;
  ProblemPriority = ProblemPriority;

  constructor(
    private tourProblemService: TourProblemService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadProblems();
  }

  loadProblems(): void {
    this.tourProblemService.getProblems(this.page, this.pageSize).subscribe({
      next: (result: PagedResults<TourProblem>) => {
        this.problems = result.results;
        this.totalCount = result.totalCount;
      },
      error: (err) => {
        console.error('Error loading problems:', err);
      }
    });
  }

  onCreateNew(): void {
    this.router.navigate(['/tour-problem/form']);
  }

  onEdit(problem: TourProblem): void {
    this.router.navigate(['/tour-problem/form', problem.id]);
  }

  onDelete(id: number): void {
    if (confirm('Da li ste sigurni da želite da obrišete ovaj problem?')) {
      this.tourProblemService.deleteProblem(id).subscribe({
        next: () => {
          this.loadProblems();
        },
        error: (err) => {
          console.error('Error deleting problem:', err);
        }
      });
    }
  }

  getCategoryLabel(category: ProblemCategory): string {
    const labels: { [key in ProblemCategory]: string } = {
      [ProblemCategory.Safety]: 'Bezbednost',
      [ProblemCategory.Navigation]: 'Navigacija',
      [ProblemCategory.Content]: 'Sadržaj',
      [ProblemCategory.Accessibility]: 'Pristupačnost',
      [ProblemCategory.Other]: 'Ostalo'
    };
    return labels[category];
  }

  getPriorityLabel(priority: ProblemPriority): string {
    const labels: { [key in ProblemPriority]: string } = {
      [ProblemPriority.Low]: 'Nizak',
      [ProblemPriority.Medium]: 'Srednji',
      [ProblemPriority.High]: 'Visok',
      [ProblemPriority.Critical]: 'Kritičan'
    };
    return labels[priority];
  }

  getPriorityClass(priority: ProblemPriority): string {
    const classes: { [key in ProblemPriority]: string } = {
      [ProblemPriority.Low]: 'priority-low',
      [ProblemPriority.Medium]: 'priority-medium',
      [ProblemPriority.High]: 'priority-high',
      [ProblemPriority.Critical]: 'priority-critical'
    };
    return classes[priority];
  }
}
