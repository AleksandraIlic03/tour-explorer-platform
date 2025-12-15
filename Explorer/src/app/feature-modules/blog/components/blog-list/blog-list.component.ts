import { Component, OnInit } from '@angular/core';
import { BlogService } from '../../services/blog.service';
import { BlogPost } from '../../models/blog.model';
import { Router } from '@angular/router';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';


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
    this.loadAllBlogs();
  }

  goToDetails(blogId?: number): void {
    if (!blogId) return;
     this.router.navigate(['details', blogId], { relativeTo: this.route });
  }

  loadAllBlogs(): void {
    this.blogService.getAllBlogs().subscribe({
      next: (data) => {
        const sortedBlogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        
        // Load images for all blogs before displaying
        if (sortedBlogs.length === 0) {
          this.blogs = [];
          this.filterBlogsByStatus();
          return;
        }

        const imageRequests = sortedBlogs.map(blog => 
          blog.id 
            ? this.blogService.getImagesByBlogId(blog.id).pipe(
                catchError(err => {
                  console.error(`Failed to load images for blog ${blog.id}:`, err);
                  return of([]);
                })
              )
            : of([])
        );

        forkJoin(imageRequests).subscribe({
          next: (imagesArray) => {
            sortedBlogs.forEach((blog, index) => {
              blog.images = imagesArray[index];
            });
            this.blogs = sortedBlogs;
            this.filterBlogsByStatus();
          },
          error: (err) => {
            console.error('Error loading images:', err);
            this.blogs = sortedBlogs;
            this.filterBlogsByStatus();
          }
        });
      }
    });
  }

  loadMyBlogs(): void {
    this.blogService.getMyBlogs().subscribe({
      next: (data) => {
        const draftBlogs = data.filter(blog => blog.status === 'Draft').sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        
        if (draftBlogs.length === 0) {
          this.blogs = [];
          this.filterBlogsByStatus();
          return;
        }

        // Load images for all draft blogs before displaying
        const imageRequests = draftBlogs.map(blog => 
          blog.id 
            ? this.blogService.getImagesByBlogId(blog.id).pipe(
                catchError(err => {
                  console.error(`Failed to load images for blog ${blog.id}:`, err);
                  return of([]);
                })
              )
            : of([])
        );

        forkJoin(imageRequests).subscribe({
          next: (imagesArray) => {
            draftBlogs.forEach((blog, index) => {
              blog.images = imagesArray[index];
              console.log(`Blog ${blog.id} loaded with ${imagesArray[index].length} images`);
            });
            this.blogs = draftBlogs;
            this.filterBlogsByStatus();
          },
          error: (err) => {
            console.error('Error loading images for drafts:', err);
            this.blogs = draftBlogs;
            this.filterBlogsByStatus();
          }
        });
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
