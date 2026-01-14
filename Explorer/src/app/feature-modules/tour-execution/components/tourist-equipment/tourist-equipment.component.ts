import { Component, OnInit } from '@angular/core';
import { TouristEquipmentService } from '../../services/tourist-equipment.service';
import { Equipment } from '../../../administration/models/equipment.model';
import { TouristEquipment } from '../../models/tourist-equipment.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-tourist-equipment',
  templateUrl: './tourist-equipment.component.html',
  styleUrls: ['./tourist-equipment.component.css']
})
export class TouristEquipmentComponent implements OnInit {

  allEquipment: Equipment[] = [];
  myEquipment: TouristEquipment[] = [];

  constructor(private service: TouristEquipmentService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.service.getAllEquipment().subscribe({
      next: (result: PagedResults<Equipment>) => {
        this.allEquipment = result.results;
        this.getMyEquipment();
      },
      error: (err: any) => console.log(err)
    });
  }

  getMyEquipment(): void {
    this.service.getOwnedEquipment().subscribe({
      next: (result: PagedResults<TouristEquipment>) => {
        this.myEquipment = result.results;
      },
      error: (err: any) => console.log(err)
    });
  }

  getOwnedId(equipmentId: number): number | undefined {
    const found = this.myEquipment.find(te => te.equipmentId === equipmentId);
    return found ? found.id : undefined;
  }

  onAddClicked(equipmentId: number): void {
    this.service.addEquipment(equipmentId).subscribe({
      next: () => {
        this.getMyEquipment();
      },
      error: (err: any) => alert("Error adding equipment: " + err.error)
    });
  }

  onRemoveClicked(id: number): void {
    this.service.deleteEquipment(id).subscribe({
      next: () => {
        this.getMyEquipment();
      },
      error: (err: any) => alert("Error deleting equipment: " + err.error)
    });
  }
}