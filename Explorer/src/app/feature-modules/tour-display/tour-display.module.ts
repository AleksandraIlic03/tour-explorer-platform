import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatTabsModule } from '@angular/material/tabs';

import { TourListComponent } from './components/tour-list/tour-list.component';
import { TourCardComponent } from './components/tour-card/tour-card.component';
import { TourDetailComponent } from './components/tour-detail/tour-detail.component';
import { KeyPointDetailComponent } from './components/keypoint-detail/keypoint-detail.component';
import { MarketplaceModule } from '../marketplace/marketplace.module';
import { ReviewFormComponent } from './components/review-form/review-form.component';

const routes: Routes = [
  { path: '', component: TourListComponent },
  { path: ':id', component: TourDetailComponent },
  { path: ':tourId/keypoints/:keyPointId', component: KeyPointDetailComponent }
];


@NgModule({
  declarations: [
    TourListComponent,
    TourCardComponent,
    TourDetailComponent,
    KeyPointDetailComponent,
    ReviewFormComponent  
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    TextFieldModule, 
    MatTabsModule,
    RouterModule.forChild(routes),
    MarketplaceModule
  ]
})
export class TourDisplayModule { }
