import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/env/environment';
import { BlogComment } from '../models/blog-comment.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class BlogCommentsService {
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  getCommentsByBlogId(blogId: number): Observable<BlogComment[]> {
    const url = `${environment.apiHost}blogs/${blogId}/comments`;
    console.log('GET comments URL:', url);
    return this.http.get<any[]>(url).pipe(
      map(comments => comments.map(c => this.mapToComment(c)))
    );
  }

  create(blogId: number, text: string): Observable<void> {
    const url = `${environment.apiHost}blogs/${blogId}/comments`;
    const payload = {
      content: text
    };
    console.log('POST comment URL:', url, 'Payload:', payload);
    return this.http.post<void>(url, payload);
  }

  update(blogId: number, commentId: number, text: string): Observable<void> {
    const url = `${environment.apiHost}blogs/${blogId}/comments/${commentId}`;
    const payload = {
      content: text
    };
    console.log('PUT comment URL:', url, 'Payload:', payload);
    return this.http.put<void>(url, payload);
  }

  delete(blogId: number, commentId: number): Observable<void> {
    const url = `${environment.apiHost}blogs/${blogId}/comments/${commentId}`;
    console.log('DELETE comment URL:', url);
    return this.http.delete<void>(url);
  }

  private mapToComment(dto: any): BlogComment {
    console.log('Mapping DTO to Comment:', dto);
    const mapped = {
      id: dto.commentId || dto.CommentId || dto.id,
      blogId: dto.blogId || dto.blogPostId || dto.BlogPostId,
      userId: dto.authorId || dto.AuthorId || dto.userId,
      username: dto.authorName || dto.username || `Korisnik ${dto.authorId || dto.AuthorId || dto.userId}`,
      text: dto.content || dto.Content || dto.text,
      createdAt: dto.createdAt || dto.CreatedAt || dto.creationTime,
      updatedAt: dto.updatedAt || dto.UpdatedAt || dto.lastEditTime
    };
    console.log('Mapped comment:', mapped);
    return mapped;
  }
}
