import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { BlogPost } from '../../models/blog.model';
import { BlogService } from '../../services/blog.service';
import { Observable, forkJoin } from 'rxjs';
import { Router } from '@angular/router';


@Component({
  selector: 'xp-blog-form',
  templateUrl: './blog-form.component.html',
  styleUrls: ['./blog-form.component.css']
})
export class BlogFormComponent implements OnChanges {

  @Input() blog?: BlogPost;
  @Output() formSubmitted = new EventEmitter<void>();

  blogForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required)
  });

  selectedFiles: File[] = [];

  constructor(private blogService: BlogService, private router: Router) { }

  ngOnChanges(): void {
    if (this.blog) {
      this.blogForm.patchValue({
        title: this.blog.title,
        description: this.blog.description
      });
    }
  }

  onFileSelected(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  submitForm(): void {
    const blogData: BlogPost = {
      id: this.blog?.id,
      title: this.blogForm.value.title || '',
      description: this.blogForm.value.description || ''
    };

    const save$ = this.blog ? 
      this.blogService.updateBlog(blogData) : 
      this.blogService.createBlog(blogData);

    save$.subscribe({
      next: (savedBlog) => {
        if (this.selectedFiles.length > 0) {
          this.uploadImages(savedBlog.id!);
        } else {
          this.router.navigate(['/blog']);
        }
      }
    });
  }

  private uploadImages(blogId: number) {
  
    const uploads = this.selectedFiles.map(file => this.uploadImage(blogId, file));

    forkJoin(uploads).subscribe({
      next: () => this.router.navigate(['/blog']), 
      error: err => console.error('Upload failed', err)
    });
  }

  private uploadImage(blogId: number, file: File) {
    const reader = new FileReader();

    return new Observable<void>(observer => {
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];

        this.blogService.addBlogImage(blogId, {
          Base64: base64,
          ContentType: file.type,
          Order: 0
        }).subscribe({
          next: () => observer.complete(),
          error: err => observer.error(err)
        });
      };

      reader.readAsDataURL(file);
    });
  }

}
