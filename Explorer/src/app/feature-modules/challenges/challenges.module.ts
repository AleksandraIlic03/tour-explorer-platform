import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { ChallengeListComponent } from './challenge-list/challenge-list.component';
import { ChallengeFormComponent } from './challenge-form/challenge-form.component';
import { ChallengeBrowserComponent } from './challenge-browser/challenge-browser.component';
import { ChallengeExecutionComponent } from './challenge-execution/challenge-execution.component';

const routes: Routes = [
  { path: '', component: ChallengeListComponent },
  { path: 'form', component: ChallengeFormComponent },
  { path: 'form/:id', component: ChallengeFormComponent },
  { path: 'browse', component: ChallengeBrowserComponent },
  { path: 'execution/:id', component: ChallengeExecutionComponent }
];

@NgModule({
  declarations: [
    ChallengeListComponent,
    ChallengeFormComponent,
    ChallengeBrowserComponent,
    ChallengeExecutionComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    ChallengeListComponent,
    ChallengeFormComponent,
    ChallengeBrowserComponent
  ]
})
export class ChallengesModule { }
