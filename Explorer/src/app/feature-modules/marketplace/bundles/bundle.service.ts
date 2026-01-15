import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Bundle } from './bundle.model';

@Injectable({
  providedIn: 'root'
})
export class BundleService {

  constructor(private http: HttpClient) { }

  getByAuthor(authorId: number): Observable<Bundle[]> {
    return this.http.get<Bundle[]>(environment.apiHost + 'author/bundles', {
      params: { authorId: authorId }
    });
  }

  create(bundle: Bundle, authorId: number): Observable<Bundle> {
    return this.http.post<Bundle>(environment.apiHost + 'author/bundles', bundle, {
      params: { authorId: authorId }
    });
  }

  update(bundle: Bundle): Observable<Bundle> {
    return this.http.put<Bundle>(environment.apiHost + 'author/bundles/' + bundle.id, bundle);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'author/bundles/' + id);
  }

  publish(id: number): Observable<Bundle> {
    return this.http.put<Bundle>(environment.apiHost + 'author/bundles/' + id + '/publish', {});
  }

  archive(id: number): Observable<Bundle> {
    return this.http.put<Bundle>(environment.apiHost + 'author/bundles/' + id + '/archive', {});
  }
}