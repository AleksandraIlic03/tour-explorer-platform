import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TouristEquipmentComponent } from './tourist-equipment/tourist-equipment.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: 'tourist-equipment', component: TouristEquipmentComponent }
];

@NgModule({
  declarations: [ TouristEquipmentComponent ],
  imports: [
    CommonModule, 
    RouterModule.forChild(routes)
  ],
  exports: [
    TouristEquipmentComponent
  ]
})
export class TourExecutionModule { }
