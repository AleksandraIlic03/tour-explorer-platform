import { Component, Input, OnInit, Output, EventEmitter} from '@angular/core';
import { BlogComment } from '../../models/blog-comment.model';
import { BlogCommentsService } from '../../services/blog-comments.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-blog-comments',
  templateUrl: './blog-comments.component.html',
  styleUrls: ['./blog-comments.component.css']
})
export class BlogCommentsComponent implements OnInit {
  @Input() blogId!: number;
  @Input() blogStatus!: string; // da znamo da li je blog objavljen
  @Output() commentAdded = new EventEmitter<void>();
  
  comments: BlogComment[] = [];
  editingComment: BlogComment | null = null;
  showAddForm: boolean = false;
  message: string = '';
  isError: boolean = false;
  currentUserId: number = 0;

  constructor(
    private commentsService: BlogCommentsService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.currentUserId = this.authService.user$.value.id;
    this.loadComments();
  }

  loadComments(): void {
    console.log('Loading comments for blogId:', this.blogId);
    this.commentsService.getCommentsByBlogId(this.blogId).subscribe({
      next: (comments) => {
        console.log('Loaded comments:', comments);
        this.comments = comments;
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
      console.log('Updating comment:', {
        blogId: this.blogId,
        commentId: this.editingComment.id,
        text: formData.text
      });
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
      // Kreiranje novog komentara
      console.log('Creating comment:', {
        blogId: this.blogId,
        text: formData.text
      });
      this.commentsService.create(this.blogId, formData.text).subscribe({
        next: () => {
          this.showMessage('Komentar uspešno dodat!', false);
          this.showAddForm = false; // Zatvori formu nakon dodavanja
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

    console.log('Deleting comment:', {
      blogId: this.blogId,
      commentId: commentId
    });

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

    // Provera da li je prošlo manje od 15 minuta
    const now = new Date();
    const createdAt = new Date(comment.createdAt);
    const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
    
    return diffMinutes <= 15;
  }

  canAddComment(): boolean {
    // Komentari se mogu dodavati samo na objavljene blogove (Published, Active, Famous)
    return this.blogStatus === 'Published' || 
           this.blogStatus === 'Active' || 
           this.blogStatus === 'Famous';
  }

  getRemainingTime(comment: BlogComment): string {
    const now = new Date();
    const createdAt = new Date(comment.createdAt);
    const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
    const remaining = Math.max(0, 15 - Math.floor(diffMinutes));
    
    if (remaining === 0) {
      return 'rok istekao';
    }
    return `preostalo ${remaining} min`;
  }

  showMessage(msg: string, error: boolean): void {
    this.message = msg;
    this.isError = error;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }
}
