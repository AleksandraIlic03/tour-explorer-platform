import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';

import { TourListComponent } from './components/tour-list/tour-list.component';
import { TourDetailComponent } from './components/tour-detail/tour-detail.component';
import { KeyPointDetailComponent } from './components/keypoint-detail/keypoint-detail.component';
import { MarketplaceModule } from '../marketplace/marketplace.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { SorterComponent } from './components/sorter/sorter.component';
import { SpinWheelComponent } from './components/spin-wheel/spin-wheel.component';
import { SpinWheelModalComponent } from './components/spin-wheel-modal/spin-wheel-modal.component';
import { TourSearchModule } from '../tour-search/tour-search.module';

const routes: Routes = [
  { path: '', component: TourListComponent },
  { path: 'spin-wheel', component: SpinWheelComponent },
  { path: ':id', component: TourDetailComponent },
  { path: ':tourId/keypoints/:keyPointId', component: KeyPointDetailComponent }
];

@NgModule({
  declarations: [
    TourListComponent,
    TourDetailComponent,
    KeyPointDetailComponent,
    SorterComponent,
    SpinWheelComponent,
    SpinWheelModalComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    TextFieldModule, 
    MatTabsModule,
    RouterModule.forChild(routes),
    MarketplaceModule,
    SharedModule,
    MatMenuModule,
    TourSearchModule
  ]
})
export class TourDisplayModule { }
