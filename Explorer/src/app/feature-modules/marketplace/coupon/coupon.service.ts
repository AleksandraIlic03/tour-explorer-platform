import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Coupon } from './model/coupon.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class CouponService {

  private readonly apiUrl = environment.apiHost + 'coupon';

  constructor(private http: HttpClient) {}

  create(coupon: Coupon): Observable<Coupon> {
    return this.http.post<Coupon>(this.apiUrl, coupon);
  }

  update(coupon: Coupon): Observable<Coupon> {
    return this.http.put<Coupon>(this.apiUrl, coupon);
  }

  delete(couponId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${couponId}`);
  }

  getByAuthor(authorId: number): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(`${this.apiUrl}/author/${authorId}`);
  }

  get(id: number): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.apiUrl}/${id}`);
  }

  getByCode(code: string): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.apiUrl}/code/${code}`);
  }
}
