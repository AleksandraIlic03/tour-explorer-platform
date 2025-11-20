import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RatingsComponent } from './ratings/ratings.component';


@NgModule({
  declarations: [RatingsComponent],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [RatingsComponent]
})
export class StakeholdersModule { }
