import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './components/equipment-form/equipment-form.component';
import { EquipmentComponent } from './components/equipment/equipment.component';
import { FacilitiesComponent } from './components/facilities/facilities.component';
import { FacilityFormComponent } from './components/facility-form/facility-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MonumentFormComponent } from './components/monument-form/monument-form.component';
import { MonumentComponent } from './components/monument/monument.component';
import { UserManagementComponent } from './components/user-management/user-management.component';
import { UserFormComponent } from './components/user-form/user-form.component';
import { RatingsOverviewComponent } from './components/ratings-overview/ratings-overview.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { TouristWalletsComponent } from './components/tourist-wallets/tourist-wallets.component';
import { AddCreditDialogComponent } from './components/tourist-wallets/add-credit-dialog.component';

import { RouterModule } from '@angular/router';


@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    FacilitiesComponent,
    FacilityFormComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent,
    UserFormComponent,
    RatingsOverviewComponent,
    TouristWalletsComponent,
    AddCreditDialogComponent,
    UserManagementComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    MaterialModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    RouterModule
  ],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,
    FacilitiesComponent,
    FacilityFormComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent,
    RatingsOverviewComponent,
    TouristWalletsComponent
  ]
})
export class AdministrationModule { }
