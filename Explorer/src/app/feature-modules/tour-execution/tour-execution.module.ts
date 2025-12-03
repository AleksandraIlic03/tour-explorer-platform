import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TouristEquipmentComponent } from './tourist-equipment/tourist-equipment.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { SessionViewComponent } from './session-view/session-view.component';
import { KeypointInfoComponent } from './keypoint-info/keypoint-info.component';

const routes: Routes = [
  { path: 'tourist-equipment', component: TouristEquipmentComponent },
  { path: 'session/:tourId', component: SessionViewComponent }
];

@NgModule({
  declarations: [ TouristEquipmentComponent, SessionViewComponent, KeypointInfoComponent ],
  imports: [
    CommonModule, 
    RouterModule.forChild(routes), 
    SharedModule
  ],
  exports: [
    TouristEquipmentComponent,
    SessionViewComponent,
    KeypointInfoComponent
  ]
})
export class TourExecutionModule { }
