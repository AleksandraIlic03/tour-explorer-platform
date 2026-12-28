import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { ShoppingCart } from './model/shopping-cart.model';
import { environment } from 'src/env/environment';

@Injectable({ providedIn: 'root' })
export class ShoppingCartService {
  cartState = new BehaviorSubject<boolean>(false);

  private purchasedToursSubject = new BehaviorSubject<number[]>([]); 
  purchasedTours$ = this.purchasedToursSubject.asObservable();

  constructor(private http: HttpClient) {}

  toggleCart() : void {
    this.cartState.next(!this.cartState.value);
  }

  getCart(touristId: number): Observable<ShoppingCart> {
    return this.http.get<ShoppingCart>(environment.apiHost + `shopping-cart/${touristId}`);
  }

  addToCart(touristId: number, tourId: number): Observable<ShoppingCart> {
    return this.http.post<ShoppingCart>(`${environment.apiHost}shopping-cart/${touristId}/items/${tourId}`, {}).pipe(
      tap(cart => {
        this.cartState.next(true);
      })
    );
  }

  addGiftToCart(touristId: number, recipientId: number, tourId: number, message?: string): Observable<ShoppingCart> {
    const body = { recipientId, tourId, giftMessage: message } as any;
    return this.http.post<ShoppingCart>(`${environment.apiHost}shopping-cart/${touristId}/gift-items`, body).pipe(
      tap(cart => {
        this.cartState.next(true);
      })
    );
  }

  removeFromCart(touristId: number, tourId: number, recipientId?: number): Observable<ShoppingCart> {
    const url = `${environment.apiHost}shopping-cart/${touristId}/items/${tourId}`;
    if (recipientId && recipientId > 0) {
      return this.http.delete<ShoppingCart>(url, { params: { recipientId: recipientId.toString() } });
    }
    return this.http.delete<ShoppingCart>(url);
  }

  createCart(touristId: number) {
    return this.http.post<ShoppingCart>(environment.apiHost + `shopping-cart/`, {touristId});
  }

  getOrCreateCart(touristId: number) {
    return this.getCart(touristId).pipe(
      catchError(err => {
        if (err.status === 404) {
          return this.createCart(touristId);
        }
        return throwError(() => err);
      })
    );
  }

  applyCoupon(touristId: number, couponCode: string): Observable<ShoppingCart> {
    return this.http.put<ShoppingCart>(
      `${environment.apiHost}shopping-cart/${touristId}/apply-coupon`,
      {},
      {
        params: { couponCode }
      }
    );
  }

  checkout(touristId: number): Observable<ShoppingCart> {
    return this.http.put<ShoppingCart>(environment.apiHost + `shopping-cart/${touristId}/checkout`, {});
  }

  
  markPurchased(tourIds: number[]) {
    const current = this.purchasedToursSubject.value || [];
    const merged = Array.from(new Set([...current, ...tourIds]));
    this.purchasedToursSubject.next(merged);
  }
}