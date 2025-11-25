import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Position } from '../model/position.model';

@Injectable({ providedIn: 'root' })
export class PositionService {
  constructor(private http: HttpClient) {}

  upsertPosition(position: Position): void {
    this.getByTourist(position.touristId).subscribe(dbPosition => { console.log(position);
        position.id = dbPosition?.id;
        return dbPosition
        ? this.http.put<Position>(environment.apiHost + 'tourist/positions/' + dbPosition.id, position).subscribe()
        : this.http.post<Position>(environment.apiHost + 'tourist/positions', position).subscribe();
    });
  }

  getByTourist(touristId: number): Observable<Position | null> { console.log(touristId);
    return this.http.get<Position>(environment.apiHost + 'tourist/positions/' + touristId);
  }
}
