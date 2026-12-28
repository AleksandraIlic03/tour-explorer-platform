import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Equipment } from '../../models/equipment.model';
import { AdministrationService } from '../../services/administration.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-equipment-form',
  templateUrl: './equipment-form.component.html',
  styleUrls: ['./equipment-form.component.css']
})
export class EquipmentFormComponent implements OnInit {

  equipment?: Equipment;
  shouldEdit: boolean = false;

  constructor(
    private service: AdministrationService,
    private router: Router,
    private route: ActivatedRoute,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.shouldEdit = true;
      this.loadEquipment(parseInt(id));
    }
  }

  loadEquipment(id: number): void {
    this.service.getEquipment().subscribe({
      next: (result) => {
        const equipment = result.results.find(e => e.id === id);
        if (equipment) {
          this.equipment = equipment;
          this.equipmentForm.patchValue(equipment);
        } else {
          this.toastService.error('Equipment not found');
          this.router.navigate(['/equipment']);
        }
      },
      error: () => {
        this.toastService.error('Failed to load equipment');
        this.router.navigate(['/equipment']);
      }
    });
  }

  equipmentForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
  });

  addEquipment(): void {
    if (this.equipmentForm.invalid) {
      this.equipmentForm.markAllAsTouched();
      this.toastService.warning('Please fill in all required fields');
      return;
    }

    const equipment: Equipment = {
      name: this.equipmentForm.value.name || "",
      description: this.equipmentForm.value.description || "",
    };
    this.service.addEquipment(equipment).subscribe({
      next: () => {
        this.router.navigate(['/equipment']);
        this.toastService.success('Equipment created successfully');
      },
      error: () => {
        this.toastService.error('Failed to create equipment');
      }
    });
  }

  updateEquipment(): void {
    if (this.equipmentForm.invalid || !this.equipment) {
      this.equipmentForm.markAllAsTouched();
      this.toastService.warning('Please fill in all required fields');
      return;
    }

    const equipment: Equipment = {
      id: this.equipment.id,
      name: this.equipmentForm.value.name || "",
      description: this.equipmentForm.value.description || "",
    };
    this.service.updateEquipment(equipment).subscribe({
      next: () => {
        this.router.navigate(['/equipment']);
        this.toastService.success('Equipment updated successfully');
      },
      error: () => {
        this.toastService.error('Failed to update equipment');
      }
    });
  }
}
