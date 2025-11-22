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
  imageUrl: string | null = null;
  @Output() click = new EventEmitter<void>();
   onClick() {
    this.click.emit();
  }

  constructor(private authService: AuthService, private blogService: BlogService) {}

  ngOnInit(): void {
  this.user = this.authService.user$.getValue();

  if (this.blog.images?.length) {
    const imageId = this.blog.images[0].id;
    if (imageId != null) {
      this.blogService.getImageBlob(imageId).subscribe(blob => {
        this.imageUrl = URL.createObjectURL(blob);
      });
    }
  }
}

  get firstImageBase64(): string | null {
    if (!this.blog.images || this.blog.images.length === 0) return null;
    const img = this.blog.images[0];
    return `data:${img.ContentType};base64,${img.Base64}`;
  }

  getImageUrl(image?: { id?: number }): string | null {
    if (!image?.id) return null;
    return `${environment.apiHost}blog/images/${image.id}`;
  }

}
