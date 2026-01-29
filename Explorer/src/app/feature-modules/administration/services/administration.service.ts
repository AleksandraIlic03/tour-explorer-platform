import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Equipment } from '../models/equipment.model';
import { Facility } from '../models/facility.model';
import { Monument } from '../models/monument.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { UserDto, CreateUserDto } from '../models/user.model';
import { WalletUser } from '../models/wallet-user.model';

@Injectable({
  providedIn: 'root'
})
export class AdministrationService {

  constructor(private http: HttpClient) { }

  // --- Equipment CRUD ---
  getEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment');
  }

  addEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.post<Equipment>(environment.apiHost + 'administration/equipment', equipment);
  }

  updateEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.put<Equipment>(environment.apiHost + 'administration/equipment/' + equipment.id, equipment);
  }

  deleteEquipment(id: number): Observable<Equipment> {
    return this.http.delete<Equipment>(environment.apiHost + 'administration/equipment/' + id);
  }

  // --- Facility CRUD ---
  getFacilities(): Observable<PagedResults<Facility>> {
    return this.http.get<PagedResults<Facility>>(environment.apiHost + 'administration/facility');
  }

  addFacility(facility: Facility): Observable<Facility> {
    return this.http.post<Facility>(environment.apiHost + 'administration/facility', facility);
  }

  updateFacility(facility: Facility): Observable<Facility> {
    return this.http.put<Facility>(environment.apiHost + 'administration/facility/' + facility.id, facility);
  }

  deleteFacility(id: number): Observable<Facility> {
    return this.http.delete<Facility>(environment.apiHost + 'administration/facility/' + id);
  }

  getMonument(): Observable<PagedResults<Monument>> {
    return this.http.get<PagedResults<Monument>>(environment.apiHost + 'administration/monuments')
  }

  deleteMonument(id: number): Observable<Monument> {
    return this.http.delete<Monument>(environment.apiHost + 'administration/monuments/' + id);
  }

  addMonument(monument: Monument): Observable<Monument> {
    return this.http.post<Monument>(environment.apiHost + 'administration/monuments', monument);
  }

  updateMonument(monument: Monument): Observable<Monument> {
    return this.http.put<Monument>(environment.apiHost + 'administration/monuments/' + monument.id, monument);
  }

  getUsers(): Observable<PagedResults<UserDto>> {
    return this.http.get<PagedResults<UserDto>>(environment.apiHost + 'administration/users');
  }

  createUser(user: CreateUserDto): Observable<UserDto> {
    return this.http.post<UserDto>(environment.apiHost + 'administration/users/create', user);
  }

  blockUser(userId: number): Observable<void> {
    return this.http.post<void>(`${environment.apiHost}administration/users/${userId}/block`, {});
  }

  unblockUser(userId: number): Observable<void> {
    return this.http.post<void>(`${environment.apiHost}administration/users/${userId}/unblock`, {});
  }

  getAllTourists(): Observable<WalletUser[]> {
    return this.http.get<WalletUser[]>(`${environment.apiHost}tourist/wallet/all-tourists`);
  }

  // Updated to match backend WalletDto which expects `UserId` instead of `touristId`
  creditToTourist(userId: number, amount: number): Observable<any> {
    return this.http.post(`${environment.apiHost}tourist/wallet/credit`, {
      userId: userId,
      balance: amount
    });
  }
}
