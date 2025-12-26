import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../env/environment';
import { Diary } from '../models/diary.model';

@Injectable({
  providedIn: 'root'
})
export class DiaryService {

  private baseUrl = environment.apiHost + 'tourist/diaries';

  constructor(private http: HttpClient) { }

  getMyDiaries(): Observable<Diary[]> {
    return this.http.get<any>(this.baseUrl).pipe(
      map((res: any) => {
        if (Array.isArray(res)) {
          return res;
        }
        if (res && Array.isArray(res.results)) {
          return res.results;
        }
        if (res && Array.isArray(res.data)) {
          return res.data;
        }
        return [];
      })
    );
  }

  getDiary(id: number): Observable<Diary> {
    return this.http.get<Diary>(`${this.baseUrl}/${id}`);
  }

  createDiary(diary: Diary): Observable<Diary> {
    return this.http.post<Diary>(this.baseUrl, diary);
  }

  updateDiary(id: number, diary: Diary): Observable<Diary> {
    return this.http.put<Diary>(`${this.baseUrl}/${id}`, diary);
  }

  deleteDiary(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
