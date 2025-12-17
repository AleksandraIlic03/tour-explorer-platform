import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BlogListComponent } from './components/blog-list/blog-list.component';
import { BlogFormComponent } from './components/blog-form/blog-form.component';
import { BlogImagesComponent } from './components/blog-images/blog-images.component';
import { BlogCardComponent } from './components/blog-card/blog-card.component';
import { RouterModule, Routes } from '@angular/router';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BlogDetailsComponent } from './components/blog-details/blog-details.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { BlogCommentsComponent } from './components/blog-comments/blog-comments.component';
import { CommentFormComponent } from './components/comment-form/comment-form.component';

const routes: Routes = [
  { path: '', component: BlogListComponent },
  { path: 'create', component: BlogFormComponent },
  { path: 'details/:id', component: BlogDetailsComponent },
  { path: 'edit/:id', component: BlogFormComponent }
];

@NgModule({
  declarations: [
    BlogListComponent,
    BlogCardComponent,
    BlogFormComponent,
    BlogImagesComponent,
    BlogDetailsComponent,
    BlogCommentsComponent,
    CommentFormComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    MatSnackBarModule,
    RouterModule.forChild(routes)
  ]
})
export class BlogModule { }
