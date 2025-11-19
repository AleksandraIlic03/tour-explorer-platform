import { Component, OnInit } from '@angular/core';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';

@Component({
  selector: 'xp-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css']
})
export class BlogListComponent implements OnInit {

  blogs: BlogPost[] = [];
  showMyBlogs: boolean = false;

  constructor(private blogService: BlogService) { }

  ngOnInit(): void {
    this.loadAllBlogs();
  }

  loadAllBlogs(): void {
    this.blogService.getAllBlogs().subscribe({
      next: (data) => this.blogs = data.reverse() 
    });
  }

  loadMyBlogs(): void {
    this.blogService.getMyBlogs().subscribe({
      next: (data) => this.blogs = data.reverse()
    });
  }

  toggleMyBlogs(): void {
    this.showMyBlogs = !this.showMyBlogs;
    this.showMyBlogs ? this.loadMyBlogs() : this.loadAllBlogs();
  }
}
