import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';

import { MyToursComponent } from './models/my-tours/my-tours.component';
import { MyToursRoutingModule } from './my-tours-routing.module';
import { MyTourCardComponent } from './models/my-tour-card/my-tour-card.component';
import { TourSessionsModalComponent } from './my-tours-sessions-modal/tour-sessions-modal.component';

@NgModule({
  declarations: [
    MyToursComponent,
    MyTourCardComponent,
    TourSessionsModalComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    MyToursRoutingModule,
    MatTabsModule,
    MatButtonModule
  ]
})
export class MyToursModule {}

