import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { BlogPost, BlogImage } from '../models/blog.model';
import { environment } from 'src/env/environment';
import { TokenStorage } from '../../../infrastructure/auth/jwt/token.service';

@Injectable({
  providedIn: 'root'
})
export class BlogService {

  private apiUrl = environment.apiHost + 'blog/';

  constructor(private http: HttpClient, private tokenStorage: TokenStorage) { }

  getAllBlogs(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(environment.apiHost + 'blog');
  }

  getMyBlogs(): Observable<BlogPost[]> {
    const userId = this.getUserIdFromToken();
    return this.http.get<BlogPost[]>(`${environment.apiHost}blog/author/${userId}`);
  }

  getBlogById(id: number): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${environment.apiHost}blog/${id}`);
  }

  private getUserIdFromToken(): number {
    const token = this.tokenStorage.getAccessToken();
    if (!token) return 0;

    const payload = JSON.parse(atob(token.split('.')[1]));
    return +payload.id;
  }

  createBlog(blog: BlogPost): Observable<BlogPost> {
    return this.http.post<BlogPost>(this.apiUrl, blog);
  }

  updateBlog(blog: BlogPost): Observable<BlogPost> {
    return this.http.put<BlogPost>(this.apiUrl + blog.id, blog);
  }

  addBlogImageMultipart(blogId: number, formData: FormData): Observable<BlogImage> {
    return this.http.post<BlogImage>(`${this.apiUrl}${blogId}/images`, formData);
  }

  getFullImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return '';
    
    if (relativeUrl.startsWith('data:')) return relativeUrl;
    
    if (relativeUrl.startsWith('http')) return relativeUrl;
    
    const parts = relativeUrl.split('/');
    if (parts.length >= 3 && parts[0] === 'blog') {
      const blogId = parts[1];
      const fileName = parts.slice(2).join('/'); 
      return `${this.apiUrl}${blogId}/images/${fileName}`;
    }
    
    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }

  getImagesByBlogId(blogId: number): Observable<BlogImage[]> {
    return this.http.get<BlogImage[]>(`${this.apiUrl}${blogId}/images`);
  }

  deleteBlogImage(imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}images/${imageId}`);
  }

  vote(blogId: number, voteType: string): Observable<BlogPost> {
   return this.http.put<BlogPost>(`${this.apiUrl}${blogId}/vote/${voteType}`, {});
  }
  publishBlog(postId: number): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.apiUrl}${postId}/publish`, {});
  }

  archiveBlog(postId: number): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.apiUrl}${postId}/archive`, {});
  }

  updateDraft(postId: number, dto: any): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.apiUrl}${postId}/draft`, dto);
  }

  createAndPublishBlog(blog: any): Observable<BlogPost> {
    return this.createBlog(blog).pipe(
      switchMap((createdBlog: BlogPost) => this.publishBlog(createdBlog.id!))
    );
  }

}
