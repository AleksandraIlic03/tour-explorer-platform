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
  selectedImagePreviews: string[] = []; // URLs for image previews
  isSubmitting: boolean = false; // Zaštita od dvostrukog klika
  pendingAction: 'creating' | 'savingDraft' | 'publishing' | 'uploading' | 'updating' | null = null;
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

          this.setEditMode(blog.status);

          this.blogService.getImagesByBlogId(blog.id!).subscribe((images: any[]) => {
            this.existingImages = images.map(img => ({
              id: img.id,
              url: this.blogService.getFullImageUrl(img.url),
              ContentType: img.contentType,
              Order: img.order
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
    
    this.selectedImagePreviews.forEach(url => URL.revokeObjectURL(url));
    this.selectedImagePreviews = [];
    
    this.selectedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImagePreviews.push(e.target.result);
      };
      reader.readAsDataURL(file);
    });
  }

  submitForm(action: 'draft' | 'publish' | 'update' | 'createAndPublish' = 'update'): void {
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
    } else if (action === 'publish' || action === 'createAndPublish') {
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

    if (action === 'draft') {
      if (this.blog && this.blog.id) {
        this.blogService.updateDraft(this.blog.id, { title: blogData.title, description: blogData.description }).subscribe({
          next: (savedBlog) => this.afterSave(savedBlog, 'Draft saved successfully!', 'draft'),
          error: (err) => this.handleSaveError(err)
        });
      } else {
        blogData.status = 'Draft';
        this.blogService.createBlog(blogData).subscribe({
          next: (savedBlog) => this.afterSave(savedBlog, 'Draft created successfully!', 'draft'),
          error: (err) => this.handleSaveError(err)
        });
      }

      return;
    }

    if (action === 'createAndPublish') {
      blogData.status = 'Draft';
      this.blogService.createBlog(blogData).subscribe({
        next: (savedBlog: BlogPost) => {
          if (this.selectedFiles.length > 0) {
            this.uploadImagesAndPublish(savedBlog.id!);
          } else {
            this.blogService.publishBlog(savedBlog.id!).subscribe({
              next: (published) => this.afterSave(published, 'Blog published successfully!', 'publish'),
              error: (err) => this.handleSaveError(err)
            });
          }
        },
        error: (err: any) => this.handleSaveError(err)
      });

      return;
    }

    if (action === 'publish') {
      if (this.blog && this.blog.id) {
        // First update draft with text changes
        this.blogService.updateDraft(this.blog.id, { title: blogData.title, description: blogData.description }).subscribe({
          next: () => {
            // If there are new images to upload, upload them first then publish
            if (this.selectedFiles.length > 0) {
              this.uploadImagesAndPublish(this.blog!.id!);
            } else {
              // No new images, just publish
              this.blogService.publishBlog(this.blog!.id!).subscribe({
                next: (published) => this.afterSave(published, 'Blog published successfully!', 'publish'),
                error: (err) => this.handleSaveError(err)
              });
            }
          },
          error: (err) => this.handleSaveError(err)
        });
      } else {
        blogData.status = 'Published';
        this.blogService.createBlog(blogData).subscribe({
          next: (savedBlog) => this.afterSave(savedBlog, 'Blog published successfully!', 'publish'),
          error: (err) => this.handleSaveError(err)
        });
      }

      return;
    }

    const save$ = this.blog ? this.blogService.updateBlog(blogData) : this.blogService.createBlog(blogData);
    save$.subscribe({
      next: (savedBlog) => this.afterSave(savedBlog, this.blog ? 'Blog updated successfully!' : 'Blog created successfully!', 'update'),
      error: (err) => this.handleSaveError(err)
    });
  }

  private afterSave(savedBlog: BlogPost, message: string, action: 'draft' | 'publish' | 'update') {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });

    this.isSubmitting = false;
    this.pendingAction = null;

    if (this.selectedFiles.length > 0) {
      this.uploadImages(savedBlog.id!, action);
      setTimeout(() => {
        this.navigateAfterSave(action);
      }, 800);
    } else {
      this.navigateAfterSave(action);
    }
  }

  private navigateAfterSave(action: 'draft' | 'publish' | 'update') {
    if (action === 'draft') {
      this.router.navigate(['/blog'], { queryParams: { tab: 'myDrafts' } });
    } else {
      this.router.navigate(['/blog'], { queryParams: { tab: 'all' } });
    }
  }

  private handleSaveError(err: any) {
    console.error('Error saving blog:', err);
    this.isSubmitting = false;
    this.pendingAction = null;
    this.snackBar.open('Failed to save blog', 'Close', { duration: 3000 });
  }

  private uploadImages(blogId: number, action: 'draft' | 'publish' | 'update') {
    const uploads = this.selectedFiles.map((file, index) => {
      return this.uploadImage(blogId, file, index);
    });

    forkJoin(uploads).subscribe({
      next: () => {
      },
      error: err => {
        console.error('Upload failed:', err);
        this.snackBar.open('Failed to upload images', 'Close', { duration: 3000 });
      }
    });
  }

  private uploadImagesAndPublish(blogId: number) {
    console.log('Starting image upload for blog:', blogId, 'Files:', this.selectedFiles.length);
    const uploads = this.selectedFiles.map((file, index) => {
      return this.uploadImage(blogId, file, index);
    });

    forkJoin(uploads).subscribe({
      next: () => {
        this.blogService.publishBlog(blogId).subscribe({
          next: (published) => {
            this.afterSaveWithoutImageUpload(published, 'Blog published successfully!', 'publish');
          },
          error: err => {
            console.error('Publish failed:', err);
            this.snackBar.open('Images uploaded but failed to publish', 'Close', { duration: 3000 });
            this.isSubmitting = false;
            this.pendingAction = null;
          }
        });
      },
      error: err => {
        console.error('Upload failed:', err);
        this.snackBar.open('Failed to upload images', 'Close', { duration: 3000 });
        this.isSubmitting = false;
        this.pendingAction = null;
      }
    });
  }

  private afterSaveWithoutImageUpload(savedBlog: BlogPost, message: string, action: 'draft' | 'publish' | 'update') {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });

    this.isSubmitting = false;
    this.pendingAction = null;
    this.navigateAfterSave(action);
  }

  private uploadImage(blogId: number, file: File, order: number) {
    return new Observable<void>(observer => {
      const formData = new FormData();
      formData.append('File', file, file.name);
      formData.append('Order', order.toString());

      this.blogService.addBlogImageMultipart(blogId, formData).subscribe({
        next: () => {
          console.log(`Image ${file.name} uploaded successfully`);
          observer.next();
          observer.complete();
        },
        error: err => {
          console.error(`Image ${file.name} upload failed:`, err);
          console.error('Full error details:', JSON.stringify(err.error, null, 2));
          observer.error(err);
        }
      });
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

  removeSelectedImage(index: number) {
    this.selectedFiles = this.selectedFiles.filter((_, i) => i !== index);
    URL.revokeObjectURL(this.selectedImagePreviews[index]);
    this.selectedImagePreviews = this.selectedImagePreviews.filter((_, i) => i !== index);
  }

}
