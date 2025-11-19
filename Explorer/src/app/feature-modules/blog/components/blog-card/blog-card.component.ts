import { Component, Input } from '@angular/core';
import { BlogPost } from '../../models/blog.model';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-blog-card',
  templateUrl: './blog-card.component.html',
  styleUrls: ['./blog-card.component.css']
})
export class BlogCardComponent {
  @Input() blog!: BlogPost;
  user: User; 

  constructor(private authService: AuthService) {}
  
  ngOnInit(): void {
    this.user = this.authService.user$.getValue();
  }

  get firstImageBase64(): string | null {
    if (!this.blog.images || this.blog.images.length === 0) return null;
    const img = this.blog.images[0];
    return `data:${img.contentType};base64,${img.data}`;
  }
}
