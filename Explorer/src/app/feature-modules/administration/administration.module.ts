import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MonumentFormComponent } from './monument-form/monument-form.component';
import { MonumentComponent } from './monument/monument.component';
import { UserManagementComponent } from './user-management/user-management.component';



@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule
  ],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent
  ]
})
export class AdministrationModule { }
