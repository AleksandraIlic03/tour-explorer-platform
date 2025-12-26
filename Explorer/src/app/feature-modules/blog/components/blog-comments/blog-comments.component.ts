import { Component, Input, OnInit, Output, EventEmitter, OnDestroy} from '@angular/core';
import { BlogComment } from '../../models/blog-comment.model';
import { BlogCommentsService } from '../../services/blog-comments.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-blog-comments',
  templateUrl: './blog-comments.component.html',
  styleUrls: ['./blog-comments.component.css']
})
export class BlogCommentsComponent implements OnInit, OnDestroy {
  @Input() blogId!: number;
  @Input() blogStatus!: string; 
  @Output() commentAdded = new EventEmitter<void>();
  
  comments: BlogComment[] = [];
  editingComment: BlogComment | null = null;
  showAddForm: boolean = false;
  message: string = '';
  isError: boolean = false;
  currentUserId: number = 0;
  private timerInterval: any;
  private notifiedComments: Set<number> = new Set();

  constructor(
    private commentsService: BlogCommentsService,
    private authService: AuthService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.currentUserId = this.authService.user$.value.id;
    this.loadComments();
    this.timerInterval = setInterval(() => {
      this.checkForExpirationWarnings();
      this.comments = [...this.comments];
    }, 10000);
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  loadComments(): void {
    this.commentsService.getCommentsByBlogId(this.blogId).subscribe({
      next: (comments) => {
        this.comments = comments;
        this.checkForExpirationWarnings();
      },
      error: (err) => {
        console.error('Load comments error:', err);
        this.showMessage('Greška pri učitavanju komentara.', true);
      }
    });
  }

  onCommentSubmitted(formData: { text: string }): void {
    if (this.editingComment) {
      // Izmena postojećeg komentara
      this.commentsService.update(this.blogId, this.editingComment.id!, formData.text).subscribe({
        next: () => {
          this.showMessage('Komentar uspešno izmenjen!', false);
          this.editingComment = null;
          this.loadComments();
        },
        error: (err) => {
          console.error('Update error:', err);
          this.showMessage(`Greška pri izmeni komentara: ${err.error?.message || err.message || 'Nepoznata greška'}`, true);
        }
      });
    } else {
      this.commentsService.create(this.blogId, formData.text).subscribe({
        next: () => {
          this.showMessage('Komentar uspešno dodat!', false);
          this.showAddForm = false; 
          this.loadComments();
          this.commentAdded.emit();
        },
        error: (err) => {
          console.error('Create error:', err);
          this.showMessage(`Greška pri dodavanju komentara: ${err.error?.message || err.message || 'Nepoznata greška'}`, true);
        }
      });
    }
  }

  onFormCancelled(): void {
    this.editingComment = null;
    this.showAddForm = false;
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
  }

  startEdit(comment: BlogComment): void {
    if (this.canEditOrDelete(comment)) {
      this.editingComment = { ...comment };
    }
  }

  deleteComment(commentId: number): void {
    if (!confirm('Da li ste sigurni da želite da obrišete komentar?')) {
      return;
    }

    this.commentsService.delete(this.blogId, commentId).subscribe({
      next: () => {
        this.showMessage('Komentar uspešno obrisan!', false);
        this.loadComments();
        this.commentAdded.emit();
      },
      error: (err) => {
        console.error('Delete error:', err);
        this.showMessage(`Greška pri brisanju komentara: ${err.error?.message || err.message || 'Nepoznata greška'}`, true);
      }
    });
  }

  canEditOrDelete(comment: BlogComment): boolean {
    // Provera da li je korisnik autor komentara
    if (comment.userId !== this.currentUserId) {
      return false;
    }

    if (this.blogStatus === 'Archived' || this.blogStatus === 'Closed') {
      return false;
    }

    const now = new Date();
    const createdAt = new Date(comment.createdAt);
    const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
    
    return diffMinutes <= 15;
  }

  canAddComment(): boolean {
    return this.blogStatus === 'Published' || 
           this.blogStatus === 'Active' || 
           this.blogStatus === 'Famous';
  }

  checkForExpirationWarnings(): void {
    const now = new Date();
    this.comments.forEach(comment => {
      if (comment.userId !== this.currentUserId || this.notifiedComments.has(comment.id!)) {
        return;
      }
      const createdAt = new Date(comment.createdAt);
      const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
      
      if (diffMinutes >= 10 && diffMinutes <= 10.33) {
        this.toastService.info(
          `⏰ Imate još 5 minuta da izmenite komentar`,
          7000
        );
        this.notifiedComments.add(comment.id!);
      }
    });
  }

  getEditDisabledReason(comment: BlogComment): string {
    if (this.blogStatus === 'Archived') {
      return 'Blog je arhiviran';
    }
    if (this.blogStatus === 'Closed') {
      return 'Blog je zatvoren';
    }
    
    return 'Isteklo vreme za izmenu komentara';
  }

  showMessage(msg: string, error: boolean): void {
    this.message = msg;
    this.isError = error;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }
}
