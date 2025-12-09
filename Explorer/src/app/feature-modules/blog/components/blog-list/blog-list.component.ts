import { Component, OnInit } from '@angular/core';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';
import { Router } from '@angular/router';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'xp-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css']
})
export class BlogListComponent implements OnInit {

  blogs: BlogPost[] = [];
  showMyBlogs: boolean = false;
  user: User; 

  selectedFilter: string = 'all';

  constructor(private blogService: BlogService, private authService: AuthService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.user = this.authService.user$.getValue();
    this.filterBlogs('all');
  }

  goToDetails(blogId?: number): void {
    if (!blogId) return;
     this.router.navigate(['details', blogId], { relativeTo: this.route });
  }

filterBlogs(type: string): void {
    this.selectedFilter = type;

    if (type === 'all') {
      this.blogService.getAllBlogs().subscribe({
        next: (data) => this.setBlogs(data),
        error: (err) => console.log(err)
      });
    }
    else if (type === 'my') {
      this.blogService.getMyBlogs().subscribe({
        next: (data) => this.setBlogs(data),
        error: (err) => console.log(err)
      });
    }
    else if (type === 'active') {
      this.blogService.getByStatus('Active').subscribe({
        next: (data) => this.setBlogs(data),
        error: (err) => console.log(err)
      });
    }
    else if (type === 'famous') {
      this.blogService.getByStatus('Famous').subscribe({
        next: (data) => this.setBlogs(data),
        error: (err) => console.log(err)
      });
    }
  }

  private setBlogs(data: BlogPost[]): void {
    this.blogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
  }
}
