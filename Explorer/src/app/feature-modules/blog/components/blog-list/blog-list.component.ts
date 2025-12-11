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
  // Component properties
  blogs: BlogPost[] = [];
  filteredBlogs: BlogPost[] = [];
  showMyDrafts: boolean = false;
  user: User;
  selectedStatusTab: string = 'All';
  statusTabs: string[] = ['All', 'Published', 'Archived', 'Active', 'Famous']; 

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

  loadAllBlogs(): void {
    this.blogService.getAllBlogs().subscribe({
      next: (data) => {
        this.blogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        this.filterBlogsByStatus();
      }
    });
  }

  loadMyBlogs(): void {
    this.blogService.getMyBlogs().subscribe({
      next: (data) => {
        this.blogs = data.filter(blog => blog.status === 'Draft').sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        this.filterBlogsByStatus();
      }
    });
  }

  toggleMyDrafts(): void {
    this.showMyDrafts = !this.showMyDrafts;
    this.showMyDrafts ? this.loadMyBlogs() : this.loadAllBlogs();
  }

  selectStatusTab(status: string): void {
    this.selectedStatusTab = status;
    this.filterBlogsByStatus();
  }

  filterBlogsByStatus(): void {
    if (this.selectedStatusTab === 'All') {
      this.filteredBlogs = [...this.blogs];
    } else {
      this.filteredBlogs = this.blogs.filter(blog => blog.status === this.selectedStatusTab);
    }
  }

  getStatusBadgeClass(status: string | undefined): string {
    switch (status) {
      case 'Published': return 'status-published';
      case 'Archived': return 'status-archived';
      case 'Active': return 'status-active';
      case 'Famous': return 'status-famous';
      default: return 'status-default';
    }
  }
}
