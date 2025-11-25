import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MonumentFormComponent } from './monument-form/monument-form.component';
import { MonumentComponent } from './monument/monument.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { RatingsOverviewComponent } from './ratings-overview/ratings-overview.component';
import { SharedModule } from 'src/app/shared/shared.module';



@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent,
    RatingsOverviewComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent,
    RatingsOverviewComponent
  ]
})
export class AdministrationModule { }
