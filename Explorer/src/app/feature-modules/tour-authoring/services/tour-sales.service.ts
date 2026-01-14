import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TourSale } from '../models/tour-sale.model';
import { TourPrice } from '../models/tour-price.model';

@Injectable({ providedIn: 'root' })
export class TourSaleService {
  cartState = new BehaviorSubject<boolean>(false);

  private purchasedToursSubject = new BehaviorSubject<number[]>([]);
  purchasedTours$ = this.purchasedToursSubject.asObservable();

  constructor(private http: HttpClient) {}

  getSale(saleId: number): Observable<TourSale> {
    return this.http.get<TourSale>(environment.apiHost + `tours/sales/${saleId}`);
  }

  getSalesByAuthor(authorId: number, onlyActive: boolean = false): Observable<TourSale[]> {
    return  onlyActive
      ? this.http.get<TourSale[]>(environment.apiHost + `tours/sales/by-author/${authorId}`)
      : this.http.get<TourSale[]>(environment.apiHost + `tours/sales/by-author/${authorId}?onlyActive=true`);
  }

  getActiveSaleForTour(tourId: number): Observable<TourSale> {
    return this.http.get<TourSale>(environment.apiHost + `tours/sales/by-tour/${tourId}`);
  }

  getActiveSales(): Observable<TourSale[]> {
    return this.http.get<TourSale[]>(environment.apiHost + `tours/sales/active`);
  }

  getFinalPrice(tourId: number): Observable<TourPrice> {
    return this.http.get<TourPrice>(environment.apiHost + `tours/sales/pricing/${tourId}`);
  }

  createSale(sale: TourSale) {
    return this.http.post<TourSale>(environment.apiHost + `tours/sales/`, sale);
  }

  updateSale(sale: TourSale): Observable<TourSale> {
    return this.http.put<TourSale>(environment.apiHost + 'tours/sales/' + sale.id, sale);
  }

  deleteSale(saleId: number): Observable<TourSale> {
    return this.http.delete<TourSale>(environment.apiHost + 'tours/sales/' + saleId);
  }
}