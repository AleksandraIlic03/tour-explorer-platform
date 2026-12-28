import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdministrationService } from '../../services/administration.service';
import { Equipment } from '../../models/equipment.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';


@Component({
  selector: 'xp-equipment',
  templateUrl: './equipment.component.html',
  styleUrls: ['./equipment.component.css']
})
export class EquipmentComponent implements OnInit {

  equipment: Equipment[] = [];
  
  constructor(
    private service: AdministrationService,
    private router: Router,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.getEquipment();
  }
  
  deleteEquipment(id: number): void {
    this.service.deleteEquipment(id).subscribe({
      next: () => {
        this.getEquipment();
        this.toastService.success('Equipment deleted successfully');
      },
      error: () => {
        this.toastService.error('Failed to delete equipment');
      }
    })
  }

  getEquipment(): void {
    this.service.getEquipment().subscribe({
      next: (result: PagedResults<Equipment>) => {
        this.equipment = result.results;
      },
      error: () => {
        this.toastService.error('Failed to load equipment');
      }
    })
  }

  onEditClicked(equipment: Equipment): void {
    this.router.navigate(['/equipment', equipment.id, 'edit']);
  }

  onAddClicked(): void {
    this.router.navigate(['/equipment/new']);
  }
}
