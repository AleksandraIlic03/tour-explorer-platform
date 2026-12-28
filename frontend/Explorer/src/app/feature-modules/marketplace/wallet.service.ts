import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from 'src/env/environment';

export interface Wallet {
  touristId: number;
  balance: number;
}

@Injectable({
  providedIn: 'root'
})
export class WalletService {
  private baseUrl = environment.apiHost + 'tourist/wallet';
  private walletUpdateSubject = new Subject<void>();
  
  walletUpdate$ = this.walletUpdateSubject.asObservable();

  constructor(private http: HttpClient) {}

  getWallet(touristId: number): Observable<Wallet> {
    return this.http.get<Wallet>(`${this.baseUrl}/${touristId}`);
  }

  // Author wallet endpoint (backend: GET api/tourist/wallet/author/{userId})
  getAuthorWallet(userId: number): Observable<Wallet> {
    return this.http.get<Wallet>(`${this.baseUrl}/author/${userId}`);
  }

  notifyWalletUpdate(): void {
    this.walletUpdateSubject.next();
  }
}
