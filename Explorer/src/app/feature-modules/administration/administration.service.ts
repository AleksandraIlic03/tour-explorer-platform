import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Equipment } from './model/equipment.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { UserDto, CreateUserDto } from './model/user.model';

@Injectable({
  providedIn: 'root'
})
export class AdministrationService {

  constructor(private http: HttpClient) { }

  getEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment')
  }

  deleteEquipment(id: number): Observable<Equipment> {
    return this.http.delete<Equipment>(environment.apiHost + 'administration/equipment/' + id);
  }

  addEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.post<Equipment>(environment.apiHost + 'administration/equipment', equipment);
  }

  updateEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.put<Equipment>(environment.apiHost + 'administration/equipment/' + equipment.id, equipment);
  }

  getUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(environment.apiHost + 'administration/users');
  }

  createUser(user: CreateUserDto): Observable<UserDto> {
    return this.http.post<UserDto>(environment.apiHost + 'administration/users/create', user);
  }

  blockUser(userId: number): Observable<void> {
    return this.http.post<void>(`${environment.apiHost}administration/users/${userId}/block`, {});
  }

}
