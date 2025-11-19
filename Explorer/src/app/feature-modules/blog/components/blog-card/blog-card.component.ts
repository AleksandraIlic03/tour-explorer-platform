import { Component, Input } from '@angular/core';
import { BlogPost } from '../../models/blog.model';

@Component({
  selector: 'xp-blog-card',
  templateUrl: './blog-card.component.html',
  styleUrls: ['./blog-card.component.css']
})
export class BlogCardComponent {
  @Input() blog!: BlogPost;

  get firstImageBase64(): string | null {
    if (!this.blog.images || this.blog.images.length === 0) return null;
    const img = this.blog.images[0];
    return `data:${img.contentType};base64,${img.data}`;
  }
}
