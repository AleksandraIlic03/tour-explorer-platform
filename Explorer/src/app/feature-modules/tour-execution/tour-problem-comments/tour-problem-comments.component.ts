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
  problem!: TourProblem & { isResolved?: boolean };
  resolvedStatusModel: string | undefined;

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
  }

  loadProblem(): void {
    this.service.getProblemById(this.problemId).subscribe({
      next: (problem) => {
       this.problem = problem;
        
      this.resolvedStatusModel = this.problem.isResolved ? 'true' : 'false'; 
    },
    error: (err) => console.error('Failed to load problem', err)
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
      next: () => {},
      error: (err) => {
      console.error('Failed to update problem status', err);
        this.resolvedStatusModel = originalStatusString; 
        this.problem.isResolved = originalStatusBoolean; 
      }
    });
  }

  canChangeStatus(): boolean {
    return this.user?.role === 'tourist' && this.problem?.reporterId === this.user?.id;
  }
}
