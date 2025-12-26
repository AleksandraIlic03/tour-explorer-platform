import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { environment } from 'src/env/environment';
import { TouristEquipment } from '../models/tourist-equipment.model';
import { Equipment } from '../../administration/models/equipment.model';

@Injectable({
  providedIn: 'root'
})

export class TouristEquipmentService 
{
    constructor(private http: HttpClient) { }
    getOwnedEquipment(): Observable<PagedResults<TouristEquipment>> {
      return this.http.get<PagedResults<TouristEquipment>>(environment.apiHost + 'tourist/touristEquipment?page=0&pageSize=0');
    }

    addEquipment(equipmentId: number): Observable<TouristEquipment> {
      const dto: TouristEquipment = {
        equipmentId: equipmentId
      };
      return this.http.post<TouristEquipment>(environment.apiHost + 'tourist/touristEquipment', dto);
    }

    deleteEquipment(id: number): Observable<void> {
      return this.http.delete<void>(environment.apiHost + 'tourist/touristEquipment/' + id);
    }

    getAllEquipment(): Observable<PagedResults<Equipment>> {
      return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment');
    }
}

