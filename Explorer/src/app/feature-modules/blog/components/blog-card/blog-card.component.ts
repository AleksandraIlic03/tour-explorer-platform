import { Component, Input, Output, EventEmitter } from '@angular/core';
import { BlogPost } from '../../models/blog.model';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { environment } from 'src/env/environment';
import { BlogService } from '../../services/blog.service';

@Component({
  selector: 'xp-blog-card',
  templateUrl: './blog-card.component.html',
  styleUrls: ['./blog-card.component.css']
})
export class BlogCardComponent {
  @Input() blog!: BlogPost;
  user: User; 
  imageUrls: string[] = [];
  currentImageIndex: number = 0;
  @Output() click = new EventEmitter<void>();
   onClick() {
    this.click.emit();
  }

  constructor(private authService: AuthService, private blogService: BlogService) {}    

  ngOnInit(): void {
    this.user = this.authService.user$.getValue();

    if (this.blog.images?.length) {
      this.imageUrls = this.blog.images
        .filter(img => img.url)
        .map(img => this.blogService.getFullImageUrl(img.url!));
    }
  }  nextImage(event: Event): void {
    event.stopPropagation();
    if (this.imageUrls.length > 0) {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.imageUrls.length;
    }
  }

  previousImage(event: Event): void {
    event.stopPropagation();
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

  getStatusBadgeClass(status: string | undefined): string {
    switch (status) {
      case 'Draft': return 'status-draft';
      case 'Published': return 'status-published';
      case 'Archived': return 'status-archived';
      case 'Active': return 'status-active';
      case 'Famous': return 'status-famous';
      default: return 'status-default';
    }
  }

}
