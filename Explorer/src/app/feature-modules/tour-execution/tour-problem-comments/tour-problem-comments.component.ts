import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TourProblemService } from '../tour-problem.service';
import { Comment, CreateCommentDto } from '../model/tour-problem.model';

@Component({
  selector: 'xp-tour-problem-comments',
  templateUrl: './tour-problem-comments.component.html',
  styleUrls: ['./tour-problem-comments.component.css']
})
export class TourProblemCommentsComponent implements OnInit {

  problemId!: number;
  comments: any[] = [];
  newComment: string = '';

  constructor(
    private route: ActivatedRoute,
    private service: TourProblemService
  ) {}

  ngOnInit(): void {
    this.problemId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadComments();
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
}
