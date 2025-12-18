import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'xp-blog-details',
  templateUrl: './blog-details.component.html',
  styleUrls: ['./blog-details.component.css']
})
export class BlogDetailsComponent implements OnInit {

  blog?: BlogPost;
  user?: User;
  isMyBlog: boolean = false; 
  imageUrls: string[] = [];
  currentImageIndex: number = 0;
  isArchiving: boolean = false;
  isPublishing: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private blogService: BlogService,
    private authService: AuthService
    , private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.user = this.authService.user$.getValue();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/blog']);
      return;
    }

    this.blogService.getAllBlogs().subscribe({
    next: (blogs) => {
      this.blog = blogs.find(b => b.id === id);
      if (!this.blog) {
        this.router.navigate(['/blog']);
        return;
      }
      this.isMyBlog = this.blog.authorId === this.user?.id;

      if (this.blog.images?.length) {
        this.blog.images.forEach(img => {
          if (img.id != null) {
            this.blogService.getImageBlob(img.id).subscribe(blob => {
              const url = URL.createObjectURL(blob);
              this.imageUrls.push(url);
            });
          }
        });
      }
    }
  });
  }

  goToEdit(): void {
    if (this.blog) this.router.navigate(['/blog/edit', this.blog.id]);
  }

  archiveBlog(): void {
    if (!this.blog || !this.blog.id) return;
    const ok = confirm('Are you sure you want to archive this blog?');
    if (!ok) return;
    this.isArchiving = true;
    this.blogService.archiveBlog(this.blog.id).subscribe({
      next: (updated) => {
        this.isArchiving = false;
        // Update local blog to reflect archived status so buttons disappear
        this.blog = updated;
        this.isMyBlog = this.blog.authorId === this.user?.id;
        // show confirmation
        this.snackBar.open('Blog archived', 'Close', { duration: 3000 });
      },
      error: (err) => {
        console.error('Failed to archive blog', err);
        this.isArchiving = false;
        alert('Failed to archive the blog.');
      }
    });
  }

  publishDraftBlog(): void {
    if (!this.blog || !this.blog.id) return;
    const ok = confirm('Are you sure you want to publish this draft?');
    if (!ok) return;
    this.isPublishing = true;
    this.blogService.publishBlog(this.blog.id).subscribe({
      next: (updated) => {
        this.isPublishing = false;
        this.snackBar.open('Blog published successfully', 'Close', { duration: 3000 });
        this.router.navigate(['/blog']);
      },
      error: (err) => {
        console.error('Failed to publish blog', err);
        this.isPublishing = false;
        alert('Failed to publish the blog.');
      }
    });
  }

  nextImage(): void {
    if (this.imageUrls.length > 0) {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.imageUrls.length;
    }
  }

  previousImage(): void {
    if (this.imageUrls.length > 0) {
      this.currentImageIndex = (this.currentImageIndex - 1 + this.imageUrls.length) % this.imageUrls.length;
    }
  }

  get hasMultipleImages(): boolean {
    return this.imageUrls.length > 1;
  }

  get currentImageUrl(): string | null {
    return this.imageUrls.length > 0 ? this.imageUrls[this.currentImageIndex] : null;
  }

  get userVoteType(): string | undefined {
    if (!this.blog?.votes || !this.user) return undefined;
    const myVote = this.blog.votes.find(v => v.userId === this.user!.id);
    return myVote?.voteType;
  }

  onUpvote(): void {
    this.handleVote('Upvote');
  }

  onDownvote(): void {
    this.handleVote('Downvote');
  }

  handleVote(type: string): void {
    if (!this.blog?.id) return;
    
    this.blogService.vote(this.blog.id, type).subscribe({
      next: (updatedBlog) => {
        if (this.blog) {
          this.blog.voteScore = updatedBlog.voteScore;
          this.blog.votes = updatedBlog.votes;
          this.blog.status = updatedBlog.status;
        }
      },
      error: (err) => console.error('Vote failed', err)
    });
  }

  onCommentAction(): void {
    if (this.blog && this.blog.id) {
      this.blogService.getAllBlogs().subscribe({
        next: (blogs) => {
          const updatedBlog = blogs.find(b => b.id === this.blog?.id);
          if (updatedBlog) {
            this.blog = updatedBlog;
          }
        },
        error: (err) => console.error('Error refreshing blog:', err)
      });
    }
  }
}
