import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { BlogPost } from '../../models/blog.model';
import { BlogService } from '../../services/blog.service';
import { Observable, forkJoin } from 'rxjs';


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

  constructor(private blogService: BlogService) { }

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
          this.formSubmitted.emit();
        }
      }
    });
  }

  private uploadImages(blogId: number) {
    const uploadObservables = this.selectedFiles.map(file => {
      const reader = new FileReader();
      const obs = new Observable<void>(observer => {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          this.blogService.addBlogImage(blogId, {
            data: base64,
            contentType: file.type,
            order: 0
          }).subscribe({
            next: () => observer.complete(),
            error: err => observer.error(err)
          });
        };
        reader.readAsDataURL(file);
      });
      return obs;
    });

    forkJoin(uploadObservables).subscribe({
      next: () => this.formSubmitted.emit()
    });
  }
}
