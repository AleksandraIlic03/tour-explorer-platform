import { Component, OnInit } from '@angular/core';
import { TourProblemService } from '../../services/tour-problem.service';
import { TourProblem, ProblemCategory, ProblemPriority } from '../../models/tour-problem.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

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
  user: { role: string } | null = null;
  // Enumi za prikaz u HTML-u
  ProblemCategory = ProblemCategory;
  ProblemPriority = ProblemPriority;

  constructor(
    private tourProblemService: TourProblemService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
    this.loadProblems();
  }

  loadProblems(): void {
    this.tourProblemService.getProblems(this.page, this.pageSize).subscribe({
      next: (result: PagedResults<TourProblem>) => {
        this.problems = result.results.map(p => ({
        ...p,
        createdAt: p.createdAt ? new Date(p.createdAt) : undefined,
        occurredAt: new Date(p.occurredAt),
        deadline: p.deadline ? new Date(p.deadline) : undefined
      }));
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
    if (confirm('Are you sure you want to delete this problem?')) {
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

  onViewComments(problem: TourProblem): void {
    this.router.navigate(['/tour-problem', problem.id, 'comments']);
  }


  getCategoryLabel(category: ProblemCategory): string {
    const labels: { [key in ProblemCategory]: string } = {
      [ProblemCategory.Safety]: 'Safety',
      [ProblemCategory.Navigation]: 'Navigation',
      [ProblemCategory.Content]: 'Content',
      [ProblemCategory.Accessibility]: 'Accessibility',
      [ProblemCategory.Other]: 'Other'
    };
    return labels[category];
  }

  getPriorityLabel(priority: ProblemPriority): string {
    const labels: { [key in ProblemPriority]: string } = {
      [ProblemPriority.Low]: 'Low',
      [ProblemPriority.Medium]: 'Medium',
      [ProblemPriority.High]: 'High',
      [ProblemPriority.Critical]: 'Critical'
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

  isOverdue(problem: TourProblem): boolean {
  if (problem.isResolved || !problem.createdAt) return false;

  const now = new Date();
  const diffMs = now.getTime() - problem.createdAt.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays > 5;
}

}
