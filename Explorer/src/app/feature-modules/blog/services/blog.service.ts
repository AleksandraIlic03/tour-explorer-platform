import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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

  addBlogImage(blogId: number, image: BlogImage): Observable<BlogImage> {
    return this.http.post<BlogImage>(this.apiUrl + blogId + '/images', image);
  }

  updateBlogImage(image: BlogImage): Observable<BlogImage> {
    return this.http.put<BlogImage>(this.apiUrl + 'images/' + image.id, image);
  }

  getImageBlob(imageId: number): Observable<Blob> {
    return this.http.get(`${environment.apiHost}blog/images/${imageId}`, { responseType: 'blob' });
  }

  addBlogImageMultipart(blogId: number, formData: FormData) {
    return this.http.post(`${this.apiUrl}${blogId}/images`, formData);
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
  // Publish a blog post (PUT api/blog/{id}/publish)
  publishBlog(postId: number): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.apiUrl}${postId}/publish`, {});
  }

  // Archive a blog post (PUT api/blog/{id}/archive)
  archiveBlog(postId: number): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.apiUrl}${postId}/archive`, {});
  }

  // Update a draft post's content without publishing (PUT api/blog/{id}/draft)
  updateDraft(postId: number, dto: any): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.apiUrl}${postId}/draft`, dto);
  }


}
