import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { UserManagementComponent } from './user-management/user-management.component';
import { RatingsOverviewComponent } from './ratings-overview/ratings-overview.component';



@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    UserManagementComponent,
    RatingsOverviewComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule
  ],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,
    UserManagementComponent,
    RatingsOverviewComponent
  ]
})
export class AdministrationModule { }
