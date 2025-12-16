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
  blogs: BlogPost[] = [];
  filteredBlogs: BlogPost[] = [];
  user: User;
  
  selectedTab: string = 'all'; // 'all', 'myBlogs', 'myDrafts', 'Published', 'Archived', 'Active', 'Famous'
  scopeTabs: string[] = ['My Blogs', 'My Drafts'];
  statusTabs: string[] = ['All','Published', 'Archived', 'Active', 'Famous'];

  constructor(private blogService: BlogService, private authService: AuthService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.user = this.authService.user$.getValue();
    
    this.route.queryParams.subscribe(params => {
      const tab = params['tab'];
      if (tab === 'myDrafts') {
        this.selectedTab = 'myDrafts';
      } else if (tab === 'myBlogs') {
        this.selectedTab = 'myBlogs';
      } else {
        this.selectedTab = 'all';
      }
      this.loadAndFilterBlogs();
    });
  }

  goToDetails(blogId?: number): void {
    if (!blogId) return;
     this.router.navigate(['details', blogId], { relativeTo: this.route });
  }

  loadMyDrafts(): void {
    this.blogService.getMyBlogs().subscribe({
      next: (data) => {
        const draftBlogs = data.filter(blog => blog.status === 'Draft').sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        
        if (draftBlogs.length === 0) {
          this.blogs = [];
          this.filteredBlogs = [];
          return;
        }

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
            });
            this.blogs = draftBlogs;
            this.filteredBlogs = [...this.blogs];
          },
          error: (err) => {
            console.error('Error loading images for drafts:', err);
            this.blogs = draftBlogs;
            this.filteredBlogs = [...this.blogs];
          }
        });
      }
    });
  }

  selectTab(tab: string): void {
    if (tab === 'All Blogs') {
      this.selectedTab = 'all';
    } else if (tab === 'My Blogs') {
      this.selectedTab = 'myBlogs';
    } else if (tab === 'My Drafts') {
      this.selectedTab = 'myDrafts';
    } else {
      this.selectedTab = tab;
    }
    this.loadAndFilterBlogs();
  }

  loadAndFilterBlogs(): void {
    if (this.selectedTab === 'all') {
      this.loadAllBlogsAndFilter('All');
    } else if (this.selectedTab === 'myBlogs') {
      this.loadMyBlogsAndFilter('All');
    } else if (this.selectedTab === 'myDrafts') {
      this.loadMyDrafts();
    } else {
      this.loadAllBlogsAndFilter(this.selectedTab);
    }
  }

  loadAllBlogsAndFilter(status: string): void {
    this.blogService.getAllBlogs().subscribe({
      next: (data) => {
        const sortedBlogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        
        if (sortedBlogs.length === 0) {
          this.blogs = [];
          this.filteredBlogs = [];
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
            if (status === 'All') {
              this.filteredBlogs = [...this.blogs];
            } else {
              this.filteredBlogs = this.blogs.filter(blog => blog.status === status);
            }
          },
          error: (err) => {
            console.error('Error loading images:', err);
            this.blogs = sortedBlogs;
            if (status === 'All') {
              this.filteredBlogs = [...this.blogs];
            } else {
              this.filteredBlogs = this.blogs.filter(blog => blog.status === status);
            }
          }
        });
      }
    });
  }

  loadMyBlogsAndFilter(status: string): void {
    this.blogService.getMyBlogs().subscribe({
      next: (data) => {
        const myBlogs = data.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        
        if (myBlogs.length === 0) {
          this.blogs = [];
          this.filteredBlogs = [];
          return;
        }

        const imageRequests = myBlogs.map(blog => 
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
            myBlogs.forEach((blog, index) => {
              blog.images = imagesArray[index];
            });
            this.blogs = myBlogs;
            // Apply status filter
            if (status === 'All') {
              this.filteredBlogs = [...this.blogs];
            } else {
              this.filteredBlogs = this.blogs.filter(blog => blog.status === status);
            }
          },
          error: (err) => {
            console.error('Error loading images for my blogs:', err);
            this.blogs = myBlogs;
            if (status === 'All') {
              this.filteredBlogs = [...this.blogs];
            } else {
              this.filteredBlogs = this.blogs.filter(blog => blog.status === status);
            }
          }
        });
      }
    });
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
