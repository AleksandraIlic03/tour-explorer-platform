import { Component, EventEmitter, Input, Output, OnChanges, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { BlogPost } from '../../models/blog.model';
import { BlogService } from '../../services/blog.service';
import { Observable, forkJoin } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';


@Component({
  selector: 'xp-blog-form',
  templateUrl: './blog-form.component.html',
  styleUrls: ['./blog-form.component.css']
})
export class BlogFormComponent implements OnChanges, OnInit {

  @Input() blog?: BlogPost;
  @Output() formSubmitted = new EventEmitter<void>();
  existingImages: any[] = [];

  blogForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required)
  });

  selectedFiles: File[] = [];
  isSubmitting: boolean = false; // Zaštita od dvostrukog klika
  // Track specific pending action so template can show per-button loading state
  pendingAction: 'creating' | 'savingDraft' | 'publishing' | 'uploading' | 'updating' | null = null;
  // editMode: 'full' = draft / new, 'description-only' = published, 'read-only' = archived
  editMode: 'full' | 'description-only' | 'read-only' = 'full';

  constructor(private blogService: BlogService, private router: Router, private route: ActivatedRoute,  private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const blogId = Number(id);

      this.blogService.getBlogById(blogId).subscribe({
        next: blog => {
          this.blog = blog;
          this.blogForm.patchValue({
            title: blog.title,
            description: blog.description
          });

          // Set edit mode based on status
          this.setEditMode(blog.status);

          this.blogService.getImagesByBlogId(blog.id!).subscribe((images: any[]) => {
             this.existingImages = images.filter(img => img.base64 && img.id != null).map(img => ({
                 id: img.id,
                 Base64: img.base64,
                 ContentType: img.contentType,
                 url: `data:${img.contentType};base64,${img.base64}`
             }));
          });

        },
        error: () => this.router.navigate(['/blog'])
      });
    }
  }


  ngOnChanges(): void {
    if (this.blog) {
      this.blogForm.patchValue({
        title: this.blog.title,
        description: this.blog.description
      });
      this.setEditMode(this.blog.status);
    }
  }

  setEditMode(status: string | undefined): void {
    switch (status) {
      case 'Draft':
        this.editMode = 'full';
        this.blogForm.enable();
        break;
      case 'Published':
        this.editMode = 'description-only';
        this.blogForm.get('title')?.disable();
        this.blogForm.get('description')?.enable();
        break;
      case 'Archived':
        this.editMode = 'read-only';
        this.blogForm.disable();
        break;
      default:
        this.editMode = 'full';
        this.blogForm.enable();
        break;
    }
  }

  onFileSelected(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  submitForm(action: 'draft' | 'publish' | 'update' = 'update'): void {
    if (this.isSubmitting) {
      console.log('Form already submitting, ignoring duplicate click');
      return;
    }

    if (this.editMode === 'read-only') {
      console.log('Cannot edit archived blog');
      return;
    }

    if (this.blogForm.invalid) {
      console.log('Form is invalid');
      return;
    }

    this.isSubmitting = true;
    if (action === 'draft') {
      this.pendingAction = this.blog && this.blog.id ? 'savingDraft' : 'creating';
    } else if (action === 'publish') {
      this.pendingAction = 'publishing';
    } else {
      this.pendingAction = this.blog ? 'updating' : 'creating';
    }
    console.log('Submitting form...', {
      blog: this.blog,
      selectedFiles: this.selectedFiles.length,
      action: action
    });

    const blogData: any = {
      id: this.blog?.id,
      title: this.blogForm.value.title || '',
      description: this.blogForm.value.description || ''
    };

    // Handle actions using dedicated endpoints when appropriate
    if (action === 'draft') {
      if (this.blog && this.blog.id) {
        // update draft via dedicated endpoint
        this.blogService.updateDraft(this.blog.id, { title: blogData.title, description: blogData.description }).subscribe({
          next: (savedBlog) => this.afterSave(savedBlog, 'Draft saved successfully!'),
          error: (err) => this.handleSaveError(err)
        });
      } else {
        // create as draft
        blogData.status = 'Draft';
        this.blogService.createBlog(blogData).subscribe({
          next: (savedBlog) => this.afterSave(savedBlog, 'Draft created successfully!'),
          error: (err) => this.handleSaveError(err)
        });
      }

      return;
    }

    if (action === 'publish') {
      if (this.blog && this.blog.id) {
        // save changes first (use updateDraft to ensure content saved) then publish
        this.blogService.updateDraft(this.blog.id, { title: blogData.title, description: blogData.description }).subscribe({
          next: () => {
            this.blogService.publishBlog(this.blog!.id!).subscribe({
              next: (published) => this.afterSave(published, 'Blog published successfully!'),
              error: (err) => this.handleSaveError(err)
            });
          },
          error: (err) => this.handleSaveError(err)
        });
      } else {
        // create as published
        blogData.status = 'Published';
        this.blogService.createBlog(blogData).subscribe({
          next: (savedBlog) => this.afterSave(savedBlog, 'Blog published successfully!'),
          error: (err) => this.handleSaveError(err)
        });
      }

      return;
    }

    // Default update flow
    const save$ = this.blog ? this.blogService.updateBlog(blogData) : this.blogService.createBlog(blogData);
    save$.subscribe({
      next: (savedBlog) => this.afterSave(savedBlog, this.blog ? 'Blog updated successfully!' : 'Blog created successfully!'),
      error: (err) => this.handleSaveError(err)
    });
  }

  private afterSave(savedBlog: BlogPost, message: string) {
    console.log('Blog saved:', savedBlog);
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });

    if (this.selectedFiles.length > 0) {
      console.log('Uploading images for blog:', savedBlog.id);
      this.pendingAction = 'uploading';
      this.uploadImages(savedBlog.id!);
    } else {
      this.isSubmitting = false;
      this.pendingAction = null;
      this.router.navigate(['']);
    }
  }

  private handleSaveError(err: any) {
    console.error('Error saving blog:', err);
    this.isSubmitting = false;
    this.pendingAction = null;
    this.snackBar.open('Failed to save blog', 'Close', { duration: 3000 });
  }

  private uploadImages(blogId: number) {
    console.log('Starting image upload for blog:', blogId, 'Files:', this.selectedFiles.length);
    const uploads = this.selectedFiles.map((file, index) => {
      console.log(`Uploading image ${index + 1}/${this.selectedFiles.length}:`, file.name);
      return this.uploadImage(blogId, file, index);
    });

    forkJoin(uploads).subscribe({
      next: () => {
       console.log('All images uploaded successfully');
       this.snackBar.open('Images uploaded successfully!', 'Close', { duration: 3000 });
       this.isSubmitting = false;
       this.pendingAction = null;
       this.router.navigate(['']);
      },
      error: err => {
        console.error('Upload failed:', err);
        this.snackBar.open('Failed to upload images', 'Close', { duration: 3000 });
        this.isSubmitting = false;
        this.pendingAction = null;
      }
    });
  }

  private uploadImage(blogId: number, file: File, order: number) {
    const reader = new FileReader();

    return new Observable<void>(observer => {
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];

        console.log(`Sending image to backend:`, { blogId, fileName: file.name, order });

        this.blogService.addBlogImage(blogId, {
          Base64: base64,
          ContentType: file.type,
          Order: order
        }).subscribe({
          next: () => {
            console.log(`Image ${file.name} uploaded successfully`);
            observer.complete();
          },
          error: err => {
            console.error(`Image ${file.name} upload failed:`, err);
            observer.error(err);
          }
        });
      };

      reader.readAsDataURL(file);
    });
  }

  removeExistingImage(img: any) {
    if (!img.id) return;

    this.blogService.deleteBlogImage(img.id).subscribe({
      next: () => {
        this.existingImages = this.existingImages.filter(i => i.id !== img.id);
      },
      error: err => console.error('Failed to delete image', err)
    });
  }


}
