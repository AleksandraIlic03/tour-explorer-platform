import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { FacilitiesComponent } from './facilities/facilities.component';
import { FacilityFormComponent } from './facility-form/facility-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MonumentFormComponent } from './monument-form/monument-form.component';
import { MonumentComponent } from './monument/monument.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { RatingsOverviewComponent } from './ratings-overview/ratings-overview.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ChallengeListComponent } from './challenge-list/challenge-list.component';
import { ChallengeFormComponent } from './challenge-form/challenge-form.component';



@NgModule({
  declarations: [
    EquipmentFormComponent,
    EquipmentComponent,
    FacilitiesComponent,
    FacilityFormComponent,
    MonumentFormComponent,
    MonumentComponent,
    UserManagementComponent,
    RatingsOverviewComponent,
    ChallengeListComponent,
    ChallengeFormComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    SharedModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule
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
    ChallengeListComponent,
    ChallengeFormComponent
  ]
})
export class AdministrationModule { }
