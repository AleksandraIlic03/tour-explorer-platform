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
  
  selectedTab: string = 'all'; // 'all', 'myBlogs'
  scopeTabIndex: number = 0; // 0 = All Blogs, 1 = My Blogs
  statusTabs: string[] = ['Draft', 'Published', 'Archived', 'Active', 'Famous'];
  selectedStatusFilters: string[] = [];
  showFilters: boolean = false;
  searchTerm: string = '';

  constructor(private blogService: BlogService, private authService: AuthService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.user = this.authService.user$.getValue();
    
    this.route.queryParams.subscribe(params => {
      const tab = params['tab'];
      if (tab === 'myBlogs') {
        this.selectedTab = 'myBlogs';
        this.scopeTabIndex = 1;
      } else {
        this.selectedTab = 'all';
        this.scopeTabIndex = 0;
      }
      this.loadAndFilterBlogs();
    });
  }

  goToDetails(blogId?: number): void {
    if (!blogId) return;
     this.router.navigate(['details', blogId], { relativeTo: this.route });
  }

  onTabChange(index: number): void {
    if (index === 0) {
      this.selectedTab = 'all';
    } else if (index === 1) {
      this.selectedTab = 'myBlogs';
    }
    this.selectedStatusFilters = [];
    this.loadAndFilterBlogs();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  toggleStatusFilter(status: string): void {
    const index = this.selectedStatusFilters.indexOf(status);
    if (index > -1) {
      this.selectedStatusFilters.splice(index, 1);
    } else {
      this.selectedStatusFilters.push(status);
    }
    this.applyFilters();
  }

  isStatusSelected(status: string): boolean {
    return this.selectedStatusFilters.includes(status);
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.blogs];

    // Apply status filters if any selected
    if (this.selectedStatusFilters.length > 0) {
      filtered = filtered.filter(blog => 
        this.selectedStatusFilters.includes(blog.status || 'Draft')
      );
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(blog => {
        const titleMatch = blog.title?.toLowerCase().includes(searchLower);
        const descriptionMatch = blog.description?.toLowerCase().includes(searchLower);
        return titleMatch || descriptionMatch;
      });
    }

    this.filteredBlogs = filtered;
  }

  loadAndFilterBlogs(): void {
    if (this.selectedTab === 'all') {
      this.loadAllBlogs();
    } else if (this.selectedTab === 'myBlogs') {
      this.loadMyBlogs();
    }
  }

  loadAllBlogs(): void {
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
            this.filteredBlogs = [...this.blogs];
            this.applyFilters();
          },
          error: (err) => {
            this.blogs = sortedBlogs;
            this.filteredBlogs = [...this.blogs];
            this.applyFilters();
          }
        });
      }
    });
  }

  loadMyBlogs(): void {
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
            this.filteredBlogs = [...this.blogs];
            this.applyFilters();
          },
          error: (err) => {
            this.blogs = myBlogs;
            this.filteredBlogs = [...this.blogs];
            this.applyFilters();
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
