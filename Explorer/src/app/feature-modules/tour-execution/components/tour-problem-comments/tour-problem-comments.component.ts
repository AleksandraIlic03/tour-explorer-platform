import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TourProblemService } from '../../services/tour-problem.service';
import { TourProblem, CreateCommentDto, ProblemCategory, ProblemPriority } from '../../models/tour-problem.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-tour-problem-comments',
  templateUrl: './tour-problem-comments.component.html',
  styleUrls: ['./tour-problem-comments.component.css']
})
export class TourProblemCommentsComponent implements OnInit {

  problemId!: number;
  comments: any[] = [];
  newComment: string = '';
  user: any;
  problem!: TourProblem;
  resolvedStatusModel: string | undefined;
  deadlineModel?: string;
  deadlineDate?: string;
  deadlineHour?: number;
  deadlineMinute?: number;
  hours = Array.from({ length: 24 }, (_, i) => i);
  minutes = Array.from({ length: 60 }, (_, i) => i);
  today = new Date();
  allProblems: TourProblem[] = [];
  tourStatus?: string | number;

  constructor(
    private route: ActivatedRoute,
    private service: TourProblemService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.problemId = Number(this.route.snapshot.paramMap.get('id'));
    this.authService.user$.subscribe(u => {
      this.user = u;
      this.loadProblem();
      this.loadComments();
    });
    this.today = new Date();
  }

  loadProblem(): void {
    this.service.getProblemById(this.problemId).subscribe({
      next: (problem) => {
      this.problem = problem;
      this.resolvedStatusModel = this.problem.isResolved ? 'true' : 'false'; 
      this.loadAllProblems();
      // Učitaj tour status samo za administratore
      if (this.user?.role === 'administrator') {
        this.loadTourStatus();
      }
    },
    error: (err) => console.error('Failed to load problem', err)
    });
  }

  loadAllProblems(): void {
    this.service.getProblems(1, 1000).subscribe({
      next: (result) => {
        this.allProblems = result.results.filter(p => p.tourId === this.problem.tourId);
      },
      error: (err) => console.error('Failed to load all tour problems', err)
    });
  }



  loadComments(): void {
    this.service.getComments(this.problemId).subscribe({
      next: (comments) => this.comments = comments
    });
  }

  addComment(): void {
    if (!this.newComment.trim()) return;
    const dto: CreateCommentDto = { content: this.newComment };

    this.service.addComment(this.problemId, dto).subscribe({
      next: (comment) => {
        this.comments.push(comment);
        this.newComment = '';
      },
      error: (err) => console.error(err)
    });
  }

  updateResolvedStatus(newStatusString: string): void {
    const newStatusBoolean = newStatusString === 'true';
    if (!this.problem || (this.problem.isResolved === newStatusBoolean)) return;

    const originalStatusBoolean = this.problem.isResolved; 
    const originalStatusString = this.resolvedStatusModel; 

    this.resolvedStatusModel = newStatusString; 
    this.problem.isResolved = newStatusBoolean; 

    this.service.markResolved(this.problem.id!, newStatusBoolean).subscribe({
      next: () => {
        this.loadAllProblems();
      },
      error: (err) => {
      console.error('Failed to update problem status', err);
        this.resolvedStatusModel = originalStatusString; 
        this.problem.isResolved = originalStatusBoolean; 
      }
    });
  }

  canChangeStatus(): boolean {
    return this.user?.role === 'tourist' && this.problem?.reporterId === this.user?.id || this.user?.role === 'administrator';
  }

  setDeadline(): void {
  if (!this.deadlineDate || this.deadlineHour === undefined || this.deadlineMinute === undefined || !this.problem) {
    return;
  }

  const dateParts = this.deadlineDate.split('-').map(Number);

  const localDate = new Date(
    dateParts[0],        // year
    dateParts[1] - 1,    // month (0-based)
    dateParts[2],        // day
    this.deadlineHour,
    this.deadlineMinute,
    0
  );

  this.service.setDeadline(this.problem.id!, localDate).subscribe({
    next: (updatedProblem) => {
      this.problem.deadline = updatedProblem.deadline
        ? new Date(updatedProblem.deadline)
        : undefined;

      this.deadlineDate = undefined;
      this.deadlineHour = undefined;
      this.deadlineMinute = undefined;
    },
    error: (err) => console.error('Failed to set deadline', err)
  });
}


  get isDeadlinePast(): boolean {
    if (!this.problem?.deadline) return false;
    const now = new Date();
    return new Date(this.problem.deadline) < now;
  }

  get isDeadlineInvalid(): boolean {
  if (!this.deadlineDate || this.deadlineHour === undefined || this.deadlineMinute === undefined) {
    return true;
  }

  const [y, m, d] = this.deadlineDate.split('-').map(Number);

  const selectedDeadline = new Date(
    y,
    m - 1,
    d,
    this.deadlineHour,
    this.deadlineMinute,
    0
  );

  return selectedDeadline <= new Date();
}


  canCloseTour(): boolean {
  if (!this.allProblems || this.allProblems.length === 0) return false;

  // Tura može da se zatvori ako postoji bar jedan problem čiji je deadline prošao
  return this.allProblems.some(p => !p.isResolved && p.deadline && new Date(p.deadline) <= new Date());
}

  get isTourClosed(): boolean {
    // Dugme je disabled ako je tura zatvorena (status je 'Closed' ili broj 3)
    return this.tourStatus === 'Closed' || this.tourStatus === 3;
  }


  closeTour(): void {
    if (!this.problem || !this.problem.tourId) return;

    this.service.closeTour(this.problem.tourId).subscribe({
      next: () => {
        alert('Tour successfully closed');
        // Osvežavanje statusa ture da bi dugme bilo disabled (samo za admin-e)
        if (this.user?.role === 'administrator') {
          this.loadTourStatus();
        }
      },
      error: (err: any) => console.error(err)
    });
  }
  get closeTourButtonText(): string {
    return 'Close Tour';
  }

  loadTourStatus(): void {
  if (!this.problem?.tourId) return;

    this.service.getTourStatus(this.problem.tourId).subscribe({
      next: (res) => this.tourStatus = res.status,
      error: (err) => console.error('Failed to get tour status', err)
    });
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

}
