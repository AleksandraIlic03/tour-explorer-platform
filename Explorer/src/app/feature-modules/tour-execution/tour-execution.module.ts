import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TouristEquipmentComponent } from './tourist-equipment/tourist-equipment.component';
import { RouterModule, Routes } from '@angular/router';
import { TourProblemCommentsComponent } from './tour-problem-comments/tour-problem-comments.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

const routes: Routes = [
  { path: 'tourist-equipment', component: TouristEquipmentComponent }
];

@NgModule({
  declarations: [ TouristEquipmentComponent, TourProblemCommentsComponent ],
  imports: [
    CommonModule, 
    FormsModule,
    RouterModule.forChild(routes)
  ],
  exports: [
    TouristEquipmentComponent,
    TourProblemCommentsComponent
  ]
})
export class TourExecutionModule { }
