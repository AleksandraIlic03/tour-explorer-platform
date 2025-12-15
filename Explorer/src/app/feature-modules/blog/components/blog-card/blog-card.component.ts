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
    console.log('Blog card initialized with blog:', this.blog);
    console.log('Blog images:', this.blog.images);

    if (this.blog.images?.length) {
      this.blog.images.forEach(img => {
        console.log('Processing image:', img);
        if (img.id != null) {
          this.blogService.getImageBlob(img.id).subscribe(blob => {
            const url = URL.createObjectURL(blob);
            console.log('Image URL created:', url);
            this.imageUrls.push(url);
          });
        }
      });
    } else {
      console.log('No images found for blog:', this.blog.id);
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
