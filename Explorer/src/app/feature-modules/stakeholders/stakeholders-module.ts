import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RatingsComponent } from './ratings/ratings.component';
import { RatingFormComponent } from './rating-form/rating-form.component';


@NgModule({
  declarations: [
    RatingsComponent,
    RatingFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    RatingsComponent,
    RatingFormComponent
  ]
})
export class StakeholdersModule { }
