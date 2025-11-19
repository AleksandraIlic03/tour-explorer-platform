import { Component, OnInit } from '@angular/core';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css']
})
export class BlogListComponent implements OnInit {

  blogs: BlogPost[] = [];
  showMyBlogs: boolean = false;

  constructor(private blogService: BlogService, private router: Router) { }

  ngOnInit(): void {
    this.loadAllBlogs();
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
