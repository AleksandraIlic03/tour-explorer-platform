import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-blog-details',
  templateUrl: './blog-details.component.html',
  styleUrls: ['./blog-details.component.css']
})
export class BlogDetailsComponent implements OnInit {

  blog?: BlogPost;
  user?: User;
  isMyBlog: boolean = false; 
  imageUrls: string[] = []

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private blogService: BlogService,
    private authService: AuthService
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

}
