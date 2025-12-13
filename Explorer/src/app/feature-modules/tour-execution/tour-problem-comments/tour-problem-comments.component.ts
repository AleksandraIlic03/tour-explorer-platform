import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TourProblemService } from '../tour-problem.service';
import { TourProblem, Comment, CreateCommentDto } from '../model/tour-problem.model';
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
  deadlineDate?: Date;
  deadlineHour?: number;
  deadlineMinute?: number;
  hours = Array.from({ length: 24 }, (_, i) => i);
  minutes = Array.from({ length: 60 }, (_, i) => i);
  today = new Date();
  allProblems: TourProblem[] = [];


  constructor(
    private route: ActivatedRoute,
    private service: TourProblemService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.problemId = Number(this.route.snapshot.paramMap.get('id'));
    this.authService.user$.subscribe(u => this.user = u);
    this.loadProblem();
    this.loadComments();
    this.today = new Date();
  }

  loadProblem(): void {
    this.service.getProblemById(this.problemId).subscribe({
      next: (problem) => {
      this.problem = problem;
      this.resolvedStatusModel = this.problem.isResolved ? 'true' : 'false'; 
      this.loadAllProblems();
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
    if (!this.deadlineDate || this.deadlineHour === undefined || this.deadlineMinute === undefined || !this.problem) return;

    const localDate = new Date(this.deadlineDate);
    const deadlineUTC = new Date(Date.UTC(
      localDate.getFullYear(),
      localDate.getMonth(),
      localDate.getDate(),
      this.deadlineHour,
      this.deadlineMinute,
      0
    ));

    this.service.setDeadline(this.problem.id!, deadlineUTC).subscribe({
      next: (updatedProblem) => {
        updatedProblem.deadline = updatedProblem.deadline ? new Date(updatedProblem.deadline) : undefined;
        this.problem.deadline = updatedProblem.deadline;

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
    if (!this.deadlineDate || this.deadlineHour === undefined || this.deadlineMinute === undefined) return true;

    const localDate = new Date(this.deadlineDate);
    const selectedDeadline = new Date(
      localDate.getFullYear(),
      localDate.getMonth(),
      localDate.getDate(),
      this.deadlineHour,
      this.deadlineMinute,
      0
    );

    return selectedDeadline <= new Date();
  }

  canCloseTour(): boolean {
    if (!this.allProblems || this.allProblems.length === 0) return false;

    return this.allProblems.some(p => !p.isResolved && p.deadline && new Date(p.deadline) <= new Date());
  }

  closeTour(): void {
    if (!this.problem || !this.problem.tourId) return;

    this.service.closeTour(this.problem.tourId).subscribe({
      next: () => alert('Tour successfully closed'),
      error: (err: any) => console.error(err)
    });
  }

  get isTourClosed(): boolean {
    return !this.canCloseTour();
  }

  get closeTourButtonText(): string {
    return 'Close Tour';
  }


}
