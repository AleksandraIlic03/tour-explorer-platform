import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Monument } from '../../administration/model/monument.model';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Injectable({
  providedIn: 'root'
})
export class MonumentService {

  constructor(private http: HttpClient) {}

 getAllMonumentsForTourists(): Observable<Monument[]> {
    return this.http.get<Monument[]>(`${environment.apiHost}administration/monuments/public`);
  }
}
