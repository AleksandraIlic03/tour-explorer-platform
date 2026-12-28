import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface PaymentRecord {
  touristId: number;
  tourId: number;
  price: number;
  paidAt?: string; 
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private baseUrl = environment.apiHost + 'payments';

  constructor(private http: HttpClient) {}

  create(record: PaymentRecord): Observable<PaymentRecord> {
    return this.http.post<PaymentRecord>(this.baseUrl, record);
  }

  getPaymentsForTourist(touristId: number): Observable<PaymentRecord[]> {
    return this.http.get<PaymentRecord[]>(`${environment.apiHost}tourist/wallet/${touristId}/payments`);
  }
}
