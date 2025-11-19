import { Component, OnInit } from '@angular/core';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';
import { Router } from '@angular/router';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';


@Component({
  selector: 'xp-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css']
})
export class BlogListComponent implements OnInit {

  blogs: BlogPost[] = [];
  showMyBlogs: boolean = false;
  user: User; 

  constructor(private blogService: BlogService, private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.loadAllBlogs();
    this.user = this.authService.user$.getValue();
  }

  goToDetails(blogId?: number): void {
    if (!blogId) return;
    this.router.navigate(['/blog', blogId]);
  }

  loadAllBlogs(): void {
    this.blogService.getAllBlogs().subscribe({
      next: (data) => this.blogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime())
    });
  }

  loadMyBlogs(): void {
    this.blogService.getMyBlogs().subscribe({
      next: (data) => this.blogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime())
    });
  }

  toggleMyBlogs(): void {
    this.showMyBlogs = !this.showMyBlogs;
    this.showMyBlogs ? this.loadMyBlogs() : this.loadAllBlogs();
  }
}
